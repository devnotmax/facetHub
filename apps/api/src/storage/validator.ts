import path from 'node:path';

export const DEFAULT_MAX_FILE_SIZE_BYTES = 25 * 1024 * 1024; // 25 MB

export type AllowedMimeType =
  | 'application/pdf'
  | 'image/png'
  | 'image/jpeg'
  | 'application/zip';

export interface ValidFileResult {
  isValid: true;
  mimeType: AllowedMimeType;
  detectedExtension: string;
}

export interface InvalidFileResult {
  isValid: false;
  code:
    | 'FILE_TOO_LARGE'
    | 'FILE_EMPTY'
    | 'DANGEROUS_FILE_TYPE'
    | 'UNSUPPORTED_FILE_TYPE'
    | 'SUSPICIOUS_EXTENSION_MISMATCH';
  reason: string;
}

export type FileValidationResult = ValidFileResult | InvalidFileResult;

// Firmas de Magic Bytes
const SIGNATURES = {
  // Permitidos
  PDF: [0x25, 0x50, 0x44, 0x46, 0x2d], // %PDF-
  PNG: [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a], // \x89PNG\r\n\x1a\n
  JPEG: [0xff, 0xd8, 0xff], // SOI + marker
  ZIP: [0x50, 0x4b, 0x03, 0x04], // PK.. standard zip
  ZIP_EMPTY: [0x50, 0x4b, 0x05, 0x06], // PK.. empty archive
  ZIP_SPANNED: [0x50, 0x4b, 0x07, 0x08], // PK.. spanned archive

  // Peligrosos/Rechazados
  DOS_PE_EXE: [0x4d, 0x5a], // "MZ" (Windows .exe, .dll, etc.)
  LINUX_ELF: [0x7f, 0x45, 0x4c, 0x46], // "\x7fELF" (Linux executables)
  SHEBANG: [0x23, 0x21], // "#!" (Bash/sh/python/perl executable scripts)
  JAVA_CLASS: [0xca, 0xfe, 0xba, 0xbe], // Java class file / Mach-O Fat Binary
  MACHO_32: [0xfe, 0xed, 0xfa, 0xce], // Mach-O 32-bit
  MACHO_64: [0xfe, 0xed, 0xfa, 0xcf], // Mach-O 64-bit
};

function matchesSignature(buffer: Buffer, signature: number[]): boolean {
  if (buffer.length < signature.length) return false;
  for (let i = 0; i < signature.length; i++) {
    if (buffer[i] !== signature[i]) {
      return false;
    }
  }
  return true;
}

/**
 * Detecta si el buffer contiene firmas de binarios ejecutables o scripts maliciosos.
 */
function isDangerousExecutable(buffer: Buffer): { isDangerous: boolean; reason?: string } {
  if (matchesSignature(buffer, SIGNATURES.DOS_PE_EXE)) {
    return {
      isDangerous: true,
      reason: 'El archivo contiene una cabecera ejecutable de Windows (PE/MZ).',
    };
  }

  if (matchesSignature(buffer, SIGNATURES.LINUX_ELF)) {
    return {
      isDangerous: true,
      reason: 'El archivo contiene una cabecera ejecutable de Linux (ELF).',
    };
  }

  if (matchesSignature(buffer, SIGNATURES.SHEBANG)) {
    return {
      isDangerous: true,
      reason: 'El archivo es un script ejecutable (cabecera Shebang #!).',
    };
  }

  if (matchesSignature(buffer, SIGNATURES.JAVA_CLASS)) {
    return {
      isDangerous: true,
      reason: 'El archivo contiene bytecode ejecutable de Java o binario Mach-O.',
    };
  }

  if (matchesSignature(buffer, SIGNATURES.MACHO_32) || matchesSignature(buffer, SIGNATURES.MACHO_64)) {
    return {
      isDangerous: true,
      reason: 'El archivo es un binario ejecutable de macOS (Mach-O).',
    };
  }

  return { isDangerous: false };
}

/**
 * Valida un archivo analizando su contenido binario real (Magic Bytes), tamaño y extensión.
 */
export function validateFileBuffer(
  buffer: Buffer,
  originalName?: string,
  maxSizeBytes: number = DEFAULT_MAX_FILE_SIZE_BYTES
): FileValidationResult {
  // 1. Tamaño no vacío
  if (!buffer || buffer.length === 0) {
    return {
      isValid: false,
      code: 'FILE_EMPTY',
      reason: 'El archivo está vacío (0 bytes).',
    };
  }

  // 2. Límite máximo de tamaño
  if (buffer.length > maxSizeBytes) {
    const maxMb = (maxSizeBytes / (1024 * 1024)).toFixed(1);
    const actualMb = (buffer.length / (1024 * 1024)).toFixed(1);
    return {
      isValid: false,
      code: 'FILE_TOO_LARGE',
      reason: `El archivo supera el tamaño máximo permitido (${actualMb} MB > ${maxMb} MB).`,
    };
  }

  // 3. Chequeo de firmas peligrosas (incluso si tiene extensión .pdf u otra)
  const dangerCheck = isDangerousExecutable(buffer);
  if (dangerCheck.isDangerous) {
    return {
      isValid: false,
      code: 'DANGEROUS_FILE_TYPE',
      reason: dangerCheck.reason ?? 'Contenido ejecutable no permitido por seguridad.',
    };
  }

  // 4. Identificación por Magic Bytes de tipos permitidos
  let detectedMime: AllowedMimeType | null = null;
  let detectedExt: string = '';

  if (matchesSignature(buffer, SIGNATURES.PDF)) {
    detectedMime = 'application/pdf';
    detectedExt = '.pdf';
  } else if (matchesSignature(buffer, SIGNATURES.PNG)) {
    detectedMime = 'image/png';
    detectedExt = '.png';
  } else if (matchesSignature(buffer, SIGNATURES.JPEG)) {
    detectedMime = 'image/jpeg';
    detectedExt = '.jpg';
  } else if (
    matchesSignature(buffer, SIGNATURES.ZIP) ||
    matchesSignature(buffer, SIGNATURES.ZIP_EMPTY) ||
    matchesSignature(buffer, SIGNATURES.ZIP_SPANNED)
  ) {
    detectedMime = 'application/zip';
    detectedExt = '.zip';
  }

  if (!detectedMime) {
    return {
      isValid: false,
      code: 'UNSUPPORTED_FILE_TYPE',
      reason: 'Tipo de archivo no permitido. Solo se aceptan PDFs, imágenes (PNG, JPEG) y archivos ZIP.',
    };
  }

  // 5. Verificación de discrepancia sospechosa entre extensión declarada y contenido real
  if (originalName) {
    const declaredExt = path.extname(originalName).toLowerCase();
    const isJpegExt = declaredExt === '.jpg' || declaredExt === '.jpeg';

    if (detectedMime === 'application/pdf' && declaredExt !== '.pdf') {
      return {
        isValid: false,
        code: 'SUSPICIOUS_EXTENSION_MISMATCH',
        reason: `Discrepancia sospechosa: El archivo es un PDF real pero tiene extensión '${declaredExt}'.`,
      };
    }

    if (detectedMime === 'image/png' && declaredExt !== '.png') {
      return {
        isValid: false,
        code: 'SUSPICIOUS_EXTENSION_MISMATCH',
        reason: `Discrepancia sospechosa: El archivo es PNG real pero tiene extensión '${declaredExt}'.`,
      };
    }

    if (detectedMime === 'image/jpeg' && !isJpegExt) {
      return {
        isValid: false,
        code: 'SUSPICIOUS_EXTENSION_MISMATCH',
        reason: `Discrepancia sospechosa: El archivo es JPEG real pero tiene extensión '${declaredExt}'.`,
      };
    }

    if (detectedMime === 'application/zip' && declaredExt !== '.zip') {
      return {
        isValid: false,
        code: 'SUSPICIOUS_EXTENSION_MISMATCH',
        reason: `Discrepancia sospechosa: El archivo es ZIP real pero tiene extensión '${declaredExt}'.`,
      };
    }
  }

  return {
    isValid: true,
    mimeType: detectedMime,
    detectedExtension: detectedExt,
  };
}

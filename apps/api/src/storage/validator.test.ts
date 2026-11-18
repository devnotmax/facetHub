import { describe, expect, it } from 'vitest';
import { validateFileBuffer } from './validator';

describe('File Validator by Magic Bytes and Security Rules', () => {
  it('acepta un PDF legítimo', () => {
    const pdfBuffer = Buffer.from('%PDF-1.4\n%âãÏÓ\n1 0 obj\n<<>>\nendobj\ntrailer\n<<>>\n%%EOF');
    const result = validateFileBuffer(pdfBuffer, 'apunte-programacion.pdf');

    expect(result.isValid).toBe(true);
    if (result.isValid) {
      expect(result.mimeType).toBe('application/pdf');
      expect(result.detectedExtension).toBe('.pdf');
    }
  });

  it('acepta una imagen PNG legítima', () => {
    const pngHeader = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0x00, 0x00]);
    const result = validateFileBuffer(pngHeader, 'portada.png');

    expect(result.isValid).toBe(true);
    if (result.isValid) {
      expect(result.mimeType).toBe('image/png');
    }
  });

  it('acepta una imagen JPEG legítima (.jpg y .jpeg)', () => {
    const jpegHeader = Buffer.from([0xff, 0xd8, 0xff, 0xe0, 0x00, 0x10, 0x4a, 0x46]);
    const resJpg = validateFileBuffer(jpegHeader, 'foto.jpg');
    const resJpeg = validateFileBuffer(jpegHeader, 'foto.jpeg');

    expect(resJpg.isValid).toBe(true);
    expect(resJpeg.isValid).toBe(true);
  });

  it('acepta un archivo ZIP legítimo', () => {
    const zipHeader = Buffer.from([0x50, 0x4b, 0x03, 0x04, 0x14, 0x00, 0x00, 0x00]);
    const result = validateFileBuffer(zipHeader, 'ejercicios.zip');

    expect(result.isValid).toBe(true);
    if (result.isValid) {
      expect(result.mimeType).toBe('application/zip');
    }
  });

  it('RECHAZA un ejecutable de Windows (PE / MZ) aunque esté renombrado a .pdf', () => {
    // "MZ" al inicio simulando un payload .exe malicioso
    const fakePdfExe = Buffer.from([0x4d, 0x5a, 0x90, 0x00, 0x03, 0x00, 0x00, 0x00]);
    const result = validateFileBuffer(fakePdfExe, 'apunte_urgente.pdf');

    expect(result.isValid).toBe(false);
    if (!result.isValid) {
      expect(result.code).toBe('DANGEROUS_FILE_TYPE');
      expect(result.reason).toContain('Windows');
    }
  });

  it('RECHAZA un script con Shebang (#!/bin/bash) aunque esté renombrado a .pdf', () => {
    const bashScriptDisguised = Buffer.from('#!/bin/bash\nrm -rf /tmp/test\n');
    const result = validateFileBuffer(bashScriptDisguised, 'resumen.pdf');

    expect(result.isValid).toBe(false);
    if (!result.isValid) {
      expect(result.code).toBe('DANGEROUS_FILE_TYPE');
      expect(result.reason).toContain('Shebang');
    }
  });

  it('RECHAZA un binario ejecutable Linux ELF (\x7fELF)', () => {
    const elfBinary = Buffer.from([0x7f, 0x45, 0x4c, 0x46, 0x02, 0x01, 0x01, 0x00]);
    const result = validateFileBuffer(elfBinary, 'compilador.pdf');

    expect(result.isValid).toBe(false);
    if (!result.isValid) {
      expect(result.code).toBe('DANGEROUS_FILE_TYPE');
      expect(result.reason).toContain('Linux');
    }
  });

  it('RECHAZA archivos vacíos de 0 bytes', () => {
    const empty = Buffer.alloc(0);
    const result = validateFileBuffer(empty, 'vacio.pdf');

    expect(result.isValid).toBe(false);
    if (!result.isValid) {
      expect(result.code).toBe('FILE_EMPTY');
    }
  });

  it('RECHAZA archivos que superan el tamaño máximo configurado', () => {
    const max1Mb = 1024 * 1024;
    // Buffer de 2 MB
    const largeBuffer = Buffer.alloc(2 * 1024 * 1024, 0x25); // '%...'
    const result = validateFileBuffer(largeBuffer, 'libro_pesado.pdf', max1Mb);

    expect(result.isValid).toBe(false);
    if (!result.isValid) {
      expect(result.code).toBe('FILE_TOO_LARGE');
    }
  });

  it('RECHAZA archivos de texto plano o extensiones no soportadas', () => {
    const txtBuffer = Buffer.from('Hola esto es un simple archivo de texto plano');
    const result = validateFileBuffer(txtBuffer, 'nota.txt');

    expect(result.isValid).toBe(false);
    if (!result.isValid) {
      expect(result.code).toBe('UNSUPPORTED_FILE_TYPE');
    }
  });

  it('RECHAZA archivos con discrepancia sospechosa entre contenido real y extensión', () => {
    // Es un PDF real por magic bytes pero tiene extensión .png
    const pdfBuffer = Buffer.from('%PDF-1.5\ncontenido...');
    const result = validateFileBuffer(pdfBuffer, 'trampa.png');

    expect(result.isValid).toBe(false);
    if (!result.isValid) {
      expect(result.code).toBe('SUSPICIOUS_EXTENSION_MISMATCH');
    }
  });
});

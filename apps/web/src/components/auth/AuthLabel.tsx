interface AuthLabelProps {
    htmlFor: string;
    children: React.ReactNode;
    className?: string;
}

export const AuthLabel = ({ htmlFor, children, className = '' }: AuthLabelProps) => {
    return (
        <label htmlFor={htmlFor} className={`block text-sm font-medium text-foreground ${className}`.trim()}>
            {children}
        </label>
    );
};
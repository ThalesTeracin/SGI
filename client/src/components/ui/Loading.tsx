interface LoadingProps {
  size?: "sm" | "md" | "lg";
  label?: string;
  fullScreen?: boolean;
}

const sizeClasses = {
  sm: "h-4 w-4 border-2",
  md: "h-8 w-8 border-4",
  lg: "h-12 w-12 border-4",
};

export function Loading({ size = "md", label, fullScreen = false }: LoadingProps) {
  const spinner = (
    <div
      className={`inline-block rounded-full border-blue-600 border-t-transparent animate-spin ${sizeClasses[size]}`}
      role="status"
      aria-label="Carregando"
    />
  );

  if (fullScreen) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-3 bg-gray-50">
        {spinner}
        {label && <p className="text-sm text-gray-600">{label}</p>}
      </div>
    );
  }

  return (
    <div className="flex items-center justify-center py-8 gap-3">
      {spinner}
      {label && <p className="text-sm text-gray-600">{label}</p>}
    </div>
  );
}

export default Loading;

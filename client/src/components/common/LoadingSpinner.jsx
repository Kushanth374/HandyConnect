export default function LoadingSpinner({ fullScreen = false, size = 'md' }) {
  const sizeClasses = { sm: 'w-5 h-5', md: 'w-9 h-9', lg: 'w-12 h-12' };

  const spinner = (
    <div className={`${sizeClasses[size]} border-3 border-slate-800 border-t-blue-500 rounded-full animate-spin shadow-lg shadow-orange-500/30`} />
  );

  if (fullScreen) {
    return (
      <div className="fixed inset-0 flex items-center justify-center bg-[#070A12]/90 backdrop-blur-md z-50">
        {spinner}
      </div>
    );
  }

  return <div className="flex items-center justify-center py-12">{spinner}</div>;
}
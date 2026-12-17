export default function Card({ children, className = '', padding = 'p-6 sm:p-8' }) {
  return (
    <div
      className={`bg-white rounded-2xl border border-frost-gray shadow-sm transition-shadow duration-200 hover:shadow-md ${padding} ${className}`.trim()}
    >
      {children}
    </div>
  );
}

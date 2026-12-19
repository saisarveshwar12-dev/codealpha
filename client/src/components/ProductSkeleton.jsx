const ProductSkeleton = ({ count = 8 }) => {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
      {Array.from({ length: count }).map((_, idx) => (
        <div
          key={idx}
          className="rounded-2xl bg-[#0e1118] border border-white/5 overflow-hidden animate-pulse"
        >
          <div className="aspect-[4/3] bg-white/5" />
          <div className="p-5 space-y-3">
            <div className="h-3 w-20 bg-white/10 rounded" />
            <div className="h-5 w-3/4 bg-white/10 rounded" />
            <div className="h-4 w-1/2 bg-white/5 rounded" />
            <div className="pt-2 flex items-center justify-between">
              <div className="h-6 w-20 bg-white/10 rounded" />
              <div className="h-9 w-24 bg-white/10 rounded-xl" />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
};

export default ProductSkeleton;

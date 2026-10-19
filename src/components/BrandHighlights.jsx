import {
  Truck,
  CreditCard,
  Headphones,
  Star,
  ShieldCheck,
  RotateCcw,
  Award,
  ThumbsUp,
} from "lucide-react";

const features = [
  {
    icon: Truck,
    title: "Free Shipping",
    description: "Free delivery on orders above $50.",
  },
  {
    icon: CreditCard,
    title: "Secure Payments",
    description: "Safe and encrypted checkout every time.",
  },
  {
    icon: Headphones,
    title: "24/7 Support",
    description: "We're here whenever you need us.",
  },
  {
    icon: Star,
    title: "Curated Quality",
    description: "Products selected with quality in mind.",
  },
  {
    icon: ShieldCheck,
    title: "Trusted Shopping",
    description: "A reliable experience from start to finish.",
  },
  {
    icon: RotateCcw,
    title: "Easy Returns",
    description: "Simple 30-day hassle-free returns.",
  },
];

export default function BrandHighlights() {
  return (
    <section className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-12 py-20 sm:py-28">
      
      {/* =====================================================
          HEADER
      ===================================================== */}
      <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-6 mb-14">
        <div>
          <div className="flex items-center gap-2.5 mb-4">
            <span className="w-6 h-[2px] bg-indigo-600" />
            <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-indigo-600">
              Why NOVA
            </span>
          </div>

          <h2 className="text-3xl sm:text-4xl lg:text-5xl leading-tight font-light tracking-tight text-gray-900">
            Shopping made <span className="font-semibold text-gray-900">better.</span>
          </h2>

          <p className="mt-4 text-sm sm:text-base text-gray-500 max-w-xl leading-relaxed">
            Everything you need for a simple, secure and enjoyable
            shopping experience.
          </p>
        </div>

        {/* Small trust indicator */}
        <div className="inline-flex items-center gap-3 self-start lg:self-auto px-4 py-2.5 rounded-full bg-gray-50 border border-gray-100">
          <span className="relative flex w-2.5 h-2.5">
            <span className="absolute inline-flex w-full h-full rounded-full bg-indigo-500 opacity-30 animate-ping" />
            <span className="relative inline-flex w-2.5 h-2.5 rounded-full bg-indigo-600" />
          </span>
          <span className="text-xs font-medium text-gray-600">
            Trusted by 50,000+ shoppers
          </span>
        </div>
      </div>

      {/* =====================================================
          FEATURES GRID (Clean, borderless, floating)
      ===================================================== */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-12">
        {features.map((feature) => {
          const Icon = feature.icon;

          return (
            <div
              key={feature.title}
              className="group relative flex flex-col items-start rounded-2xl p-4 transition-all duration-300 hover:bg-gray-50/80"
            >
              {/* Icon Box */}
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-indigo-50 mb-6 transition-all duration-300 group-hover:bg-indigo-600 group-hover:shadow-lg group-hover:shadow-indigo-600/30 group-hover:-translate-y-1">
                <Icon
                  className="h-6 w-6 text-indigo-600 transition-colors duration-300 group-hover:text-white"
                  strokeWidth={2}
                />
              </div>

              {/* Content */}
              <h3 className="text-lg font-semibold text-gray-900">
                {feature.title}
              </h3>

              <p className="mt-2 text-sm leading-relaxed text-gray-500">
                {feature.description}
              </p>
            </div>
          );
        })}
      </div>

      {/* =====================================================
          STATS BAR
      ===================================================== */}
      <div className="mt-20 grid grid-cols-2 gap-y-10 lg:grid-cols-4 border-t border-gray-100 pt-10">
        
        <div className="flex flex-col items-center justify-center text-center px-4 relative">
          <Award className="mb-3 h-6 w-6 text-gray-400" strokeWidth={1.5} />
          <span className="text-3xl font-bold tracking-tight text-gray-900">
            50K+
          </span>
          <p className="mt-1 text-[10px] font-bold uppercase tracking-widest text-gray-400">
            Happy Customers
          </p>
          {/* Subtle divider line on desktop */}
          <span className="hidden lg:block absolute right-0 top-1/2 h-12 w-px -translate-y-1/2 bg-gray-100" />
        </div>

        <div className="flex flex-col items-center justify-center text-center px-4 relative">
          <ThumbsUp className="mb-3 h-6 w-6 text-gray-400" strokeWidth={1.5} />
          <span className="text-3xl font-bold tracking-tight text-gray-900">
            10K+
          </span>
          <p className="mt-1 text-[10px] font-bold uppercase tracking-widest text-gray-400">
            Products Sold
          </p>
          <span className="hidden lg:block absolute right-0 top-1/2 h-12 w-px -translate-y-1/2 bg-gray-100" />
        </div>

        <div className="flex flex-col items-center justify-center text-center px-4 relative">
          <Star className="mb-3 h-6 w-6 text-gray-400" strokeWidth={1.5} />
          <span className="text-3xl font-bold tracking-tight text-gray-900">
            4.9
          </span>
          <p className="mt-1 text-[10px] font-bold uppercase tracking-widest text-gray-400">
            Average Rating
          </p>
          <span className="hidden lg:block absolute right-0 top-1/2 h-12 w-px -translate-y-1/2 bg-gray-100" />
        </div>

        <div className="flex flex-col items-center justify-center text-center px-4">
          <ShieldCheck className="mb-3 h-6 w-6 text-gray-400" strokeWidth={1.5} />
          <span className="text-3xl font-bold tracking-tight text-gray-900">
            98%
          </span>
          <p className="mt-1 text-[10px] font-bold uppercase tracking-widest text-gray-400">
            Satisfaction
          </p>
        </div>

      </div>
    </section>
  );
}
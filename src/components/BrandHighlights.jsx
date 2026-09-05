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
    <section className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-12 py-20 sm:py-24">
      {/* =====================================================
          HEADER
      ===================================================== */}
      <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-6 mb-10 sm:mb-12">
        <div>
          <div className="flex items-center gap-2.5 mb-4">
            <span className="w-7 h-px bg-[#4F39F6]" />

            <span className="text-[10px] sm:text-[11px] font-semibold uppercase tracking-[0.22em] text-[#4F39F6]">
              Why NOVA
            </span>
          </div>

          <h2 className="text-3xl sm:text-4xl lg:text-[46px] leading-tight font-light tracking-tight text-gray-950">
            Shopping made{" "}
            <span className="font-semibold text-[#4F39F6]">
              better.
            </span>
          </h2>

          <p className="mt-3 text-sm sm:text-base text-gray-500 max-w-xl leading-relaxed">
            Everything you need for a simple, secure and enjoyable
            shopping experience.
          </p>
        </div>

        {/* Small trust indicator */}
        <div className="inline-flex items-center gap-3 self-start lg:self-auto px-4 py-2.5 rounded-full bg-gray-50 border border-gray-100">
          <span className="relative flex w-2.5 h-2.5">
            <span className="absolute inline-flex w-full h-full rounded-full bg-[#4F39F6] opacity-30 animate-ping" />
            <span className="relative inline-flex w-2.5 h-2.5 rounded-full bg-[#4F39F6]" />
          </span>

          <span className="text-xs font-medium text-gray-500">
            Trusted by 50,000+ shoppers
          </span>
        </div>
      </div>

      {/* =====================================================
          FEATURES
      ===================================================== */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 border border-gray-100 rounded-[2rem] overflow-hidden bg-white">
        {features.map((feature, index) => {
          const Icon = feature.icon;

          return (
            <div
              key={feature.title}
              className={`
                group relative p-6 sm:p-7 lg:p-8
                bg-white
                hover:bg-gray-50/70
                transition-colors duration-300
                ${index < 3 ? "lg:border-b border-gray-100" : ""}
                ${index % 2 === 0 ? "sm:border-r border-gray-100" : ""}
                ${index % 3 !== 2 ? "lg:border-r border-gray-100" : ""}
              `}
            >
              {/* Number */}
              <span className="absolute top-6 right-7 text-[10px] font-semibold tracking-widest text-gray-200 group-hover:text-[#4F39F6]/20 transition-colors">
                0{index + 1}
              </span>

              {/* Icon */}
              <div className="w-11 h-11 rounded-xl bg-[#4F39F6]/8 flex items-center justify-center mb-5 group-hover:bg-[#4F39F6] transition-colors duration-300">
                <Icon
                  className="w-5 h-5 text-[#4F39F6] group-hover:text-white transition-colors duration-300"
                  strokeWidth={1.8}
                />
              </div>

              {/* Content */}
              <h3 className="text-base sm:text-lg font-semibold text-gray-900">
                {feature.title}
              </h3>

              <p className="mt-1.5 text-sm leading-relaxed text-gray-500 max-w-xs">
                {feature.description}
              </p>

              {/* Bottom accent */}
              <div className="mt-5 w-0 group-hover:w-8 h-px bg-[#4F39F6] transition-all duration-300" />
            </div>
          );
        })}
      </div>

      {/* =====================================================
          STATS
      ===================================================== */}
      <div className="mt-10 sm:mt-12 grid grid-cols-2 lg:grid-cols-4 divide-x divide-gray-100 border-y border-gray-100 py-7 sm:py-8">
        <div className="text-center px-3">
          <div className="flex items-center justify-center gap-2">
            <Award className="w-4 h-4 sm:w-5 sm:h-5 text-[#4F39F6]" />

            <span className="text-xl sm:text-2xl lg:text-3xl font-bold text-gray-900">
              50K+
            </span>
          </div>

          <p className="mt-1 text-[9px] sm:text-[10px] font-medium uppercase tracking-[0.12em] text-gray-400">
            Happy Customers
          </p>
        </div>

        <div className="text-center px-3">
          <div className="flex items-center justify-center gap-2">
            <ThumbsUp className="w-4 h-4 sm:w-5 sm:h-5 text-[#4F39F6]" />

            <span className="text-xl sm:text-2xl lg:text-3xl font-bold text-gray-900">
              10K+
            </span>
          </div>

          <p className="mt-1 text-[9px] sm:text-[10px] font-medium uppercase tracking-[0.12em] text-gray-400">
            Products Sold
          </p>
        </div>

        <div className="text-center px-3">
          <div className="flex items-center justify-center gap-2">
            <Star className="w-4 h-4 sm:w-5 sm:h-5 text-[#4F39F6] fill-[#4F39F6]" />

            <span className="text-xl sm:text-2xl lg:text-3xl font-bold text-gray-900">
              4.9
            </span>
          </div>

          <p className="mt-1 text-[9px] sm:text-[10px] font-medium uppercase tracking-[0.12em] text-gray-400">
            Average Rating
          </p>
        </div>

        <div className="text-center px-3">
          <div className="flex items-center justify-center gap-2">
            <ShieldCheck className="w-4 h-4 sm:w-5 sm:h-5 text-[#4F39F6]" />

            <span className="text-xl sm:text-2xl lg:text-3xl font-bold text-gray-900">
              98%
            </span>
          </div>

          <p className="mt-1 text-[9px] sm:text-[10px] font-medium uppercase tracking-[0.12em] text-gray-400">
            Satisfaction
          </p>
        </div>
      </div>
    </section>
  );
}
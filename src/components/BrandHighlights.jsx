import { 
  Truck, 
  CreditCard, 
  Headphones, 
  Star, 
  Shield, 
  RotateCcw,
  Award,
  ThumbsUp
} from 'lucide-react';

const features = [
  {
    icon: Truck,
    title: 'Free Shipping',
    description: 'Enjoy free delivery on all orders above $50',
    color: 'text-indigo-600',
    bgColor: 'bg-indigo-50',
    borderColor: 'border-indigo-100',
    hoverBg: 'group-hover:bg-indigo-50',
    iconBg: 'bg-indigo-100',
  },
  {
    icon: CreditCard,
    title: 'Secure Payment',
    description: '100% secure transactions with encryption',
    color: 'text-emerald-600',
    bgColor: 'bg-emerald-50',
    borderColor: 'border-emerald-100',
    hoverBg: 'group-hover:bg-emerald-50',
    iconBg: 'bg-emerald-100',
  },
  {
    icon: Headphones,
    title: '24/7 Support',
    description: 'Dedicated support team always ready to help',
    color: 'text-purple-600',
    bgColor: 'bg-purple-50',
    borderColor: 'border-purple-100',
    hoverBg: 'group-hover:bg-purple-50',
    iconBg: 'bg-purple-100',
  },
  {
    icon: Star,
    title: 'Curated Quality',
    description: 'Handpicked products from trusted brands',
    color: 'text-amber-600',
    bgColor: 'bg-amber-50',
    borderColor: 'border-amber-100',
    hoverBg: 'group-hover:bg-amber-50',
    iconBg: 'bg-amber-100',
  },
  {
    icon: Shield,
    title: 'Trusted Store',
    description: 'Thousands of satisfied customers worldwide',
    color: 'text-blue-600',
    bgColor: 'bg-blue-50',
    borderColor: 'border-blue-100',
    hoverBg: 'group-hover:bg-blue-50',
    iconBg: 'bg-blue-100',
  },
  {
    icon: RotateCcw,
    title: 'Easy Returns',
    description: '30-day hassle-free return policy',
    color: 'text-rose-600',
    bgColor: 'bg-rose-50',
    borderColor: 'border-rose-100',
    hoverBg: 'group-hover:bg-rose-50',
    iconBg: 'bg-rose-100',
  },
];

export default function BrandHighlights() {
  return (
    <section className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-12 py-20">
      {/* Section Header */}
      <div className="text-center mb-14">
        <div className="inline-flex items-center gap-3 mb-3">
          <span className="w-8 h-px bg-indigo-300"></span>
          <span className="text-xs font-semibold uppercase tracking-[0.25em] text-indigo-600">
            Why Nova
          </span>
          <span className="w-8 h-px bg-indigo-300"></span>
        </div>
        <h2 className="text-3xl sm:text-4xl lg:text-5xl font-light tracking-tight text-gray-900">
          Why Shop With <span className="font-semibold text-indigo-600">Nova</span>
        </h2>
        <p className="text-gray-400 text-sm mt-3 max-w-lg mx-auto">
          We're committed to providing the best shopping experience for our customers
        </p>
      </div>

      {/* Features Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6">
        {features.map((feature, index) => {
          const Icon = feature.icon;
          return (
            <div
              key={index}
              className={`group relative bg-white rounded-2xl border ${feature.borderColor} p-6 sm:p-8 transition-all duration-300 hover:shadow-xl hover:-translate-y-1.5 cursor-default overflow-hidden`}
            >
              {/* Subtle background pattern on hover */}
              <div className={`absolute inset-0 ${feature.bgColor} opacity-0 group-hover:opacity-100 transition-opacity duration-300`} />
              
              {/* Content */}
              <div className="relative z-10 flex items-start gap-4 sm:gap-5">
                {/* Icon */}
                <div className={`flex-shrink-0 w-14 h-14 rounded-2xl ${feature.iconBg} flex items-center justify-center group-hover:scale-110 transition-transform duration-300`}>
                  <Icon className={`w-7 h-7 ${feature.color}`} strokeWidth={1.8} />
                </div>

                {/* Text */}
                <div className="flex-1 min-w-0">
                  <h3 className="text-lg font-semibold text-gray-900 group-hover:text-gray-900 transition-colors">
                    {feature.title}
                  </h3>
                  <p className="text-sm text-gray-500 mt-1.5 leading-relaxed">
                    {feature.description}
                  </p>
                </div>
              </div>

              {/* Decorative corner accent */}
              <div className={`absolute -top-6 -right-6 w-12 h-12 rounded-full ${feature.bgColor} opacity-0 group-hover:opacity-100 transition-opacity duration-500`} />
            </div>
          );
        })}
      </div>

      {/* Stats Section */}
      <div className="mt-16 grid grid-cols-2 sm:grid-cols-4 gap-6 sm:gap-8 pt-8 border-t border-gray-100">
        <div className="text-center">
          <div className="flex items-center justify-center gap-2">
            <Award className="w-5 h-5 text-indigo-500" />
            <span className="text-2xl sm:text-3xl font-bold text-indigo-600">50K+</span>
          </div>
          <p className="text-xs text-gray-400 mt-1 uppercase tracking-wider">Happy Customers</p>
        </div>
        <div className="text-center">
          <div className="flex items-center justify-center gap-2">
            <ThumbsUp className="w-5 h-5 text-emerald-500" />
            <span className="text-2xl sm:text-3xl font-bold text-emerald-600">10K+</span>
          </div>
          <p className="text-xs text-gray-400 mt-1 uppercase tracking-wider">Products Sold</p>
        </div>
        <div className="text-center">
          <div className="flex items-center justify-center gap-2">
            <Star className="w-5 h-5 text-amber-500 fill-amber-500" />
            <span className="text-2xl sm:text-3xl font-bold text-amber-600">4.9⭐</span>
          </div>
          <p className="text-xs text-gray-400 mt-1 uppercase tracking-wider">Average Rating</p>
        </div>
        <div className="text-center">
          <div className="flex items-center justify-center gap-2">
            <Shield className="w-5 h-5 text-blue-500" />
            <span className="text-2xl sm:text-3xl font-bold text-blue-600">98%</span>
          </div>
          <p className="text-xs text-gray-400 mt-1 uppercase tracking-wider">Satisfaction Rate</p>
        </div>
      </div>

      {/* Trusted by badge */}
      <div className="mt-10 text-center">
        <span className="inline-flex items-center gap-2 px-5 py-2 bg-gray-50 rounded-full border border-gray-100 text-xs text-gray-400">
          <span className="w-1.5 h-1.5 rounded-full bg-indigo-500 animate-pulse"></span>
          Trusted by 50,000+ shoppers worldwide
        </span>
      </div>
    </section>
  );
}
// 'use client';

// import { useState, useEffect, Suspense } from 'react';
// import { useRouter, useSearchParams } from 'next/navigation';
// import Link from 'next/link';
// import { useSession } from 'next-auth/react';
// import { useCart } from '@/context/CartContext';
// import { 
//   CreditCard, 
//   Truck, 
//   Shield, 
//   Package, 
//   Clock, 
//   ChevronRight,
//   CheckCircle,
//   Building2,
//   Home,
//   Phone,
//   Mail,
//   MapPin,
//   User,
//   DollarSign,
//   Wallet,
//   Globe,
//   FileText
// } from 'lucide-react';

// function CheckoutContent() {
//   const { data: session, status } = useSession();
//   const router = useRouter();
//   const searchParams = useSearchParams();
//   const { clearCart, fetchCart } = useCart();
  
//   const [loading, setLoading] = useState(false);
//   const [orderPlaced, setOrderPlaced] = useState(false);
//   const [orderId, setOrderId] = useState(null);
//   const [items, setItems] = useState([]);
//   const [totalPrice, setTotalPrice] = useState(0);
//   const [totalItems, setTotalItems] = useState(0);
//   const [paymentMethod, setPaymentMethod] = useState('cod');

//   const [formData, setFormData] = useState({
//     fullName: '',
//     email: '',
//     phone: '',
//     address: '',
//     city: '',
//     state: '',
//     zipCode: '',
//     country: 'Pakistan',
//     notes: '',
//   });

//   const [focused, setFocused] = useState('');

//   useEffect(() => {
//     if (status === 'unauthenticated') {
//       router.push('/login');
//     }
//   }, [status, router]);

//   useEffect(() => {
//     try {
//       const itemsParam = searchParams.get('items');
//       if (itemsParam) {
//         const parsedItems = JSON.parse(decodeURIComponent(itemsParam));
        
//         const enrichedItems = parsedItems.map(item => ({
//           ...item,
//           productSnapshot: item.productSnapshot || {
//             name: item.productName || 'Product',
//             thumbnail: item.productThumbnail || '',
//             category: item.productCategory || '',
//           }
//         }));
        
//         setItems(enrichedItems);
        
//         let total = 0;
//         let count = 0;
//         enrichedItems.forEach(item => {
//           total += item.price * item.quantity;
//           count += item.quantity;
//         });
//         setTotalPrice(total);
//         setTotalItems(count);
//       } else {
//         router.push('/cart');
//       }
//     } catch (error) {
//       console.error('Error parsing items:', error);
//       router.push('/cart');
//     }
//   }, [searchParams, router]);

//   useEffect(() => {
//     if (session?.user) {
//       setFormData(prev => ({
//         ...prev,
//         email: session.user.email || '',
//         fullName: session.user.name || '',
//       }));
//     }
//   }, [session]);

//   const handleChange = (e) => {
//     const { name, value } = e.target;
//     setFormData(prev => ({ ...prev, [name]: value }));
//   };

//   const handleFocus = (field) => setFocused(field);
//   const handleBlur = () => setFocused('');

//   const handleSubmit = async (e) => {
//     e.preventDefault();
//     setLoading(true);

//     try {
//       const addressData = {
//         fullName: formData.fullName,
//         email: formData.email,
//         phone: formData.phone,
//         address: formData.address,
//         city: formData.city,
//         state: formData.state,
//         zipCode: formData.zipCode,
//         country: formData.country,
//         notes: formData.notes,
//       };

//       const itemsData = items.map(item => ({
//         productId: item.productId,
//         variant: item.variant,
//         quantity: item.quantity,
//         price: item.price,
//         productSnapshot: item.productSnapshot || {},
//       }));

//       router.push(
//         `/checkout/confirm?items=${encodeURIComponent(JSON.stringify(itemsData))}&address=${encodeURIComponent(JSON.stringify(addressData))}`
//       );
//     } catch (error) {
//       console.error('Checkout error:', error);
//       alert('Something went wrong. Please try again.');
//     } finally {
//       setLoading(false);
//     }
//   };

//   if (status === 'loading') {
//     return (
//       <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-12 py-8 pt-24">
//         <div className="flex items-center justify-center py-20">
//           <div className="flex flex-col items-center gap-3">
//             <div className="w-10 h-10 border-3 border-indigo-600 border-t-transparent rounded-full animate-spin"></div>
//             <p className="text-gray-500 text-sm">Loading...</p>
//           </div>
//         </div>
//       </div>
//     );
//   }

//   if (orderPlaced) {
//     return (
//       <div className="max-w-2xl mx-auto px-5 sm:px-8 lg:px-12 py-8 pt-24 text-center">
//         <div className="text-6xl mb-6">🎉</div>
//         <h2 className="text-3xl font-bold text-gray-900 mb-3">Order Placed Successfully!</h2>
//         <p className="text-gray-500 mb-6">Thank you for your order. We'll process it soon.</p>
//         <div className="bg-gray-50 rounded-xl p-4 mb-6 inline-block">
//           <p className="text-sm text-gray-600">
//             <span className="font-medium">Order ID:</span>{' '}
//             <span className="text-indigo-600 font-mono font-bold">
//               #{orderId?.slice(-8).toUpperCase()}
//             </span>
//           </p>
//         </div>
//         <div className="flex flex-wrap gap-4 justify-center">
//           <Link
//             href="/orders"
//             className="px-6 py-3 bg-indigo-600 text-white font-medium rounded-xl hover:bg-indigo-700 transition-colors"
//           >
//             View My Orders
//           </Link>
//           <Link
//             href="/shop"
//             className="px-6 py-3 bg-gray-100 text-gray-700 font-medium rounded-xl hover:bg-gray-200 transition-colors"
//           >
//             Continue Shopping
//           </Link>
//         </div>
//       </div>
//     );
//   }

//   if (items.length === 0) {
//     return (
//       <div className="max-w-2xl mx-auto px-5 sm:px-8 lg:px-12 py-8 pt-24 text-center">
//         <p className="text-gray-500">No items to checkout. Please go back to your cart.</p>
//         <Link href="/cart" className="text-indigo-600 hover:underline mt-4 inline-block">
//           Go to Cart
//         </Link>
//       </div>
//     );
//   }

//   return (
//     <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-12 py-8 pt-24">
//       {/* Progress Steps */}
//       <div className="flex items-center justify-center gap-2 mb-8">
//         <div className="flex items-center gap-2">
//           <span className="flex items-center justify-center w-8 h-8 rounded-full bg-indigo-600 text-white text-sm font-bold">1</span>
//           <span className="text-sm font-medium text-indigo-600">Cart</span>
//         </div>
//         <ChevronRight className="w-4 h-4 text-gray-300" />
//         <div className="flex items-center gap-2">
//           <span className="flex items-center justify-center w-8 h-8 rounded-full bg-indigo-600 text-white text-sm font-bold">2</span>
//           <span className="text-sm font-medium text-indigo-600">Checkout</span>
//         </div>
//         <ChevronRight className="w-4 h-4 text-gray-300" />
//         <div className="flex items-center gap-2">
//           <span className="flex items-center justify-center w-8 h-8 rounded-full bg-gray-200 text-gray-400 text-sm font-bold">3</span>
//           <span className="text-sm font-medium text-gray-400">Confirm</span>
//         </div>
//       </div>

//       <div className="grid lg:grid-cols-3 gap-8">
//         {/* Checkout Form */}
//         <div className="lg:col-span-2">
//           <form onSubmit={handleSubmit}>
//             {/* Progress Bar */}
//             <div className="mb-6 flex items-center gap-2">
//               <div className="h-1 flex-1 bg-indigo-600 rounded-full"></div>
//               <div className="h-1 flex-1 bg-gray-200 rounded-full"></div>
//               <div className="h-1 flex-1 bg-gray-200 rounded-full"></div>
//             </div>

//             {/* Shipping Address */}
//             <div className="bg-white rounded-2xl border border-gray-200 p-6 mb-6 shadow-sm hover:shadow-md transition-shadow">
//               <div className="flex items-center gap-2 mb-5">
//                 <div className="p-2 bg-indigo-50 rounded-lg">
//                   <Truck className="w-5 h-5 text-indigo-600" />
//                 </div>
//                 <h3 className="text-lg font-semibold text-gray-800">Shipping Address</h3>
//               </div>

//               <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
//                 <div className="md:col-span-2">
//                   <label className="block text-sm font-medium text-gray-700 mb-1.5">
//                     <span className="flex items-center gap-1.5">
//                       <User className="w-4 h-4 text-gray-400" />
//                       Full Name
//                     </span>
//                   </label>
//                   <input
//                     type="text"
//                     name="fullName"
//                     value={formData.fullName}
//                     onChange={handleChange}
//                     required
//                     className="w-full px-4 py-3 text-sm bg-gray-50 border-2 border-gray-200 rounded-xl focus:outline-none focus:border-indigo-400 focus:ring-4 focus:ring-indigo-100 transition-all"
//                     placeholder="John Doe"
//                   />
//                 </div>

//                 <div>
//                   <label className="block text-sm font-medium text-gray-700 mb-1.5">
//                     <span className="flex items-center gap-1.5">
//                       <Mail className="w-4 h-4 text-gray-400" />
//                       Email
//                     </span>
//                   </label>
//                   <input
//                     type="email"
//                     name="email"
//                     value={formData.email}
//                     onChange={handleChange}
//                     required
//                     className="w-full px-4 py-3 text-sm bg-gray-50 border-2 border-gray-200 rounded-xl focus:outline-none focus:border-indigo-400 focus:ring-4 focus:ring-indigo-100 transition-all"
//                     placeholder="you@example.com"
//                   />
//                 </div>

//                 <div>
//                   <label className="block text-sm font-medium text-gray-700 mb-1.5">
//                     <span className="flex items-center gap-1.5">
//                       <Phone className="w-4 h-4 text-gray-400" />
//                       Phone
//                     </span>
//                   </label>
//                   <input
//                     type="tel"
//                     name="phone"
//                     value={formData.phone}
//                     onChange={handleChange}
//                     required
//                     className="w-full px-4 py-3 text-sm bg-gray-50 border-2 border-gray-200 rounded-xl focus:outline-none focus:border-indigo-400 focus:ring-4 focus:ring-indigo-100 transition-all"
//                     placeholder="03XX-XXXXXXX"
//                   />
//                 </div>

//                 <div className="md:col-span-2">
//                   <label className="block text-sm font-medium text-gray-700 mb-1.5">
//                     <span className="flex items-center gap-1.5">
//                       <MapPin className="w-4 h-4 text-gray-400" />
//                       Address
//                     </span>
//                   </label>
//                   <textarea
//                     name="address"
//                     value={formData.address}
//                     onChange={handleChange}
//                     required
//                     rows="2"
//                     className="w-full px-4 py-3 text-sm bg-gray-50 border-2 border-gray-200 rounded-xl focus:outline-none focus:border-indigo-400 focus:ring-4 focus:ring-indigo-100 transition-all"
//                     placeholder="House #, Street, Area"
//                   />
//                 </div>

//                 <div>
//                   <label className="block text-sm font-medium text-gray-700 mb-1.5">
//                     <span className="flex items-center gap-1.5">
//                       <Building2 className="w-4 h-4 text-gray-400" />
//                       City
//                     </span>
//                   </label>
//                   <input
//                     type="text"
//                     name="city"
//                     value={formData.city}
//                     onChange={handleChange}
//                     required
//                     className="w-full px-4 py-3 text-sm bg-gray-50 border-2 border-gray-200 rounded-xl focus:outline-none focus:border-indigo-400 focus:ring-4 focus:ring-indigo-100 transition-all"
//                     placeholder="Lahore"
//                   />
//                 </div>

//                 <div>
//                   <label className="block text-sm font-medium text-gray-700 mb-1.5">
//                     <span className="flex items-center gap-1.5">
//                       <Home className="w-4 h-4 text-gray-400" />
//                       State
//                     </span>
//                   </label>
//                   <input
//                     type="text"
//                     name="state"
//                     value={formData.state}
//                     onChange={handleChange}
//                     required
//                     className="w-full px-4 py-3 text-sm bg-gray-50 border-2 border-gray-200 rounded-xl focus:outline-none focus:border-indigo-400 focus:ring-4 focus:ring-indigo-100 transition-all"
//                     placeholder="Punjab"
//                   />
//                 </div>

//                 <div>
//                   <label className="block text-sm font-medium text-gray-700 mb-1.5">
//                     <span className="flex items-center gap-1.5">
//                       <Package className="w-4 h-4 text-gray-400" />
//                       Zip Code
//                     </span>
//                   </label>
//                   <input
//                     type="text"
//                     name="zipCode"
//                     value={formData.zipCode}
//                     onChange={handleChange}
//                     required
//                     className="w-full px-4 py-3 text-sm bg-gray-50 border-2 border-gray-200 rounded-xl focus:outline-none focus:border-indigo-400 focus:ring-4 focus:ring-indigo-100 transition-all"
//                     placeholder="54000"
//                   />
//                 </div>

//                 <div>
//                   <label className="block text-sm font-medium text-gray-700 mb-1.5">
//                     <span className="flex items-center gap-1.5">
//                       <Globe className="w-4 h-4 text-gray-400" />
//                       Country
//                     </span>
//                   </label>
//                   <select
//                     name="country"
//                     value={formData.country}
//                     onChange={handleChange}
//                     required
//                     className="w-full px-4 py-3 text-sm bg-gray-50 border-2 border-gray-200 rounded-xl focus:outline-none focus:border-indigo-400 focus:ring-4 focus:ring-indigo-100 transition-all"
//                   >
//                     <option value="Pakistan">🇵🇰 Pakistan</option>
//                     <option value="India">🇮🇳 India</option>
//                     <option value="USA">🇺🇸 USA</option>
//                     <option value="UK">🇬🇧 UK</option>
//                     <option value="Canada">🇨🇦 Canada</option>
//                     <option value="Australia">🇦🇺 Australia</option>
//                     <option value="Other">🌍 Other</option>
//                   </select>
//                 </div>

//                 <div className="md:col-span-2">
//                   <label className="block text-sm font-medium text-gray-700 mb-1.5">
//                     <span className="flex items-center gap-1.5">
//                       <FileText className="w-4 h-4 text-gray-400" />
//                       Order Notes (Optional)
//                     </span>
//                   </label>
//                   <textarea
//                     name="notes"
//                     value={formData.notes}
//                     onChange={handleChange}
//                     rows="2"
//                     placeholder="Any special instructions..."
//                     className="w-full px-4 py-3 text-sm bg-gray-50 border-2 border-gray-200 rounded-xl focus:outline-none focus:border-indigo-400 focus:ring-4 focus:ring-indigo-100 transition-all"
//                   />
//                 </div>
//               </div>
//             </div>

//             {/* Payment Method */}
//             <div className="bg-white rounded-2xl border border-gray-200 p-6 mb-6 shadow-sm hover:shadow-md transition-shadow">
//               <div className="flex items-center gap-2 mb-5">
//                 <div className="p-2 bg-indigo-50 rounded-lg">
//                   <CreditCard className="w-5 h-5 text-indigo-600" />
//                 </div>
//                 <h3 className="text-lg font-semibold text-gray-800">Payment Method</h3>
//               </div>

//               <div className="space-y-3">
//                 <div 
//                   className={`flex items-center gap-4 p-4 rounded-xl border-2 cursor-pointer transition-all ${
//                     paymentMethod === 'cod' 
//                       ? 'border-indigo-500 bg-indigo-50/50' 
//                       : 'border-gray-200 hover:border-gray-300'
//                   }`}
//                   onClick={() => setPaymentMethod('cod')}
//                 >
//                   <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center flex-shrink-0 ${
//                     paymentMethod === 'cod' ? 'border-indigo-500' : 'border-gray-300'
//                   }`}>
//                     {paymentMethod === 'cod' && <CheckCircle className="w-4 h-4 text-indigo-600" />}
//                   </div>
//                   <div className="flex-1">
//                     <div className="flex items-center gap-2">
//                       <DollarSign className="w-5 h-5 text-green-600" />
//                       <span className="font-medium text-gray-800">Cash on Delivery</span>
//                     </div>
//                     <p className="text-xs text-gray-500 mt-0.5">Pay when you receive your order</p>
//                   </div>
//                 </div>

//                 <div 
//                   className={`flex items-center gap-4 p-4 rounded-xl border-2 cursor-pointer transition-all opacity-60 hover:opacity-80 ${
//                     paymentMethod === 'coming' 
//                       ? 'border-indigo-500 bg-indigo-50/50' 
//                       : 'border-gray-200'
//                   }`}
//                   onClick={() => setPaymentMethod('coming')}
//                 >
//                   <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center flex-shrink-0 ${
//                     paymentMethod === 'coming' ? 'border-indigo-500' : 'border-gray-300'
//                   }`}>
//                     {paymentMethod === 'coming' && <CheckCircle className="w-4 h-4 text-indigo-600" />}
//                   </div>
//                   <div className="flex-1">
//                     <div className="flex items-center gap-2">
//                       <Wallet className="w-5 h-5 text-purple-600" />
//                       <span className="font-medium text-gray-800">Online Payment</span>
//                       <span className="text-[10px] font-medium text-white bg-indigo-600 px-2 py-0.5 rounded-full">
//                         Coming Soon
//                       </span>
//                     </div>
//                     <p className="text-xs text-gray-500 mt-0.5">JazzCash, EasyPaisa, Credit/Debit Card</p>
//                   </div>
//                 </div>
//               </div>
//             </div>

//             <button
//               type="submit"
//               disabled={loading}
//               className="w-full px-6 py-4 bg-gradient-to-r from-indigo-600 to-purple-600 text-white font-semibold rounded-xl hover:from-indigo-700 hover:to-purple-700 transition-all shadow-lg shadow-indigo-200 hover:shadow-xl hover:-translate-y-0.5 disabled:opacity-50 disabled:cursor-not-allowed"
//             >
//               {loading ? (
//                 <span className="flex items-center justify-center gap-2">
//                   <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
//                   Processing...
//                 </span>
//               ) : (
//                 <span className="flex items-center justify-center gap-2">
//                   Place Order
//                   <ChevronRight className="w-5 h-5" />
//                 </span>
//               )}
//             </button>

//             <div className="mt-4 flex items-center justify-center gap-6 text-xs text-gray-400">
//               <span className="flex items-center gap-1.5">
//                 <Shield className="w-4 h-4" />
//                 Secure Checkout
//               </span>
//               <span className="flex items-center gap-1.5">
//                 <Clock className="w-4 h-4" />
//                 Fast Delivery
//               </span>
//               <span className="flex items-center gap-1.5">
//                 <CheckCircle className="w-4 h-4 text-green-500" />
//                 Quality Guaranteed
//               </span>
//             </div>
//           </form>
//         </div>

//         {/* Order Summary */}
//         <div className="lg:col-span-1">
//           <div className="sticky top-24 bg-gradient-to-br from-white to-gray-50/80 rounded-2xl border border-gray-200 shadow-lg p-6">
//             <h3 className="text-lg font-semibold text-gray-800 mb-5 pb-4 border-b border-gray-200 flex items-center gap-2">
//               <Package className="w-5 h-5 text-indigo-600" />
//               Order Summary
//             </h3>

//             {/* Items List */}
//             <div className="space-y-3 max-h-48 overflow-y-auto mb-4 pr-1">
//               {items.map((item, index) => {
//                 const snapshot = item.productSnapshot || {};
//                 const thumbnail = snapshot.thumbnail || '';
//                 const name = snapshot.name || item.productName || 'Product';
//                 const variantDisplay = Object.values(item.variant || {}).join(' / ');
//                 const productId = item.productId;
                
//                 return (
//                   <div key={index} className="flex gap-3 items-center bg-white rounded-xl p-2 border border-gray-100">
//                     <Link href={`/product/${productId}`} className="flex-shrink-0">
//                       <div className="w-12 h-12 rounded-lg overflow-hidden bg-gray-50 border border-gray-100">
//                         {thumbnail ? (
//                           <img
//                             src={thumbnail}
//                             alt={name}
//                             className="w-full h-full object-cover"
//                           />
//                         ) : (
//                           <div className="w-full h-full flex items-center justify-center text-xl text-gray-300">
//                             🛒
//                           </div>
//                         )}
//                       </div>
//                     </Link>
//                     <div className="flex-1 min-w-0">
//                       <Link
//                         href={`/product/${productId}`}
//                         className="text-sm font-medium text-gray-800 hover:text-indigo-600 transition-colors truncate block"
//                       >
//                         {name}
//                       </Link>
//                       {variantDisplay && (
//                         <p className="text-xs text-gray-400 truncate">{variantDisplay}</p>
//                       )}
//                       <div className="flex justify-between text-xs">
//                         <span>Qty: {item.quantity}</span>
//                         <span className="font-medium text-indigo-600">
//                           ${(item.price * item.quantity).toFixed(2)}
//                         </span>
//                       </div>
//                     </div>
//                   </div>
//                 );
//               })}
//             </div>

//             {/* Totals */}
//             <div className="border-t border-gray-200 pt-4 space-y-2">
//               <div className="flex justify-between text-sm">
//                 <span className="text-gray-600">Subtotal ({totalItems} items)</span>
//                 <span className="font-medium">${totalPrice.toFixed(2)}</span>
//               </div>
//               <div className="flex justify-between text-sm">
//                 <span className="text-gray-600">Delivery Fee</span>
//                 <span className="text-green-600 font-medium">Free</span>
//               </div>
//               <div className="flex justify-between text-sm">
//                 <span className="text-gray-600">Payment Method</span>
//                 <span className="text-sm text-gray-500">
//                   {paymentMethod === 'cod' ? 'Cash on Delivery' : 'Online (Coming Soon)'}
//                 </span>
//               </div>
//             </div>

//             <div className="mt-4 pt-4 border-t-2 border-gray-200">
//               <div className="flex justify-between items-center">
//                 <span className="text-lg font-semibold text-gray-900">Total</span>
//                 <span className="text-2xl font-bold text-indigo-600">
//                   ${totalPrice.toFixed(2)}
//                 </span>
//               </div>
//             </div>

//             <Link
//               href="/cart"
//               className="block text-center text-sm text-gray-400 hover:text-indigo-600 transition-colors mt-4"
//             >
//               ← Back to Cart
//             </Link>
//           </div>
//         </div>
//       </div>
//     </div>
//   );
// }

// export default function CheckoutPage() {
//   return (
//     <Suspense fallback={
//       <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-12 py-8 pt-24">
//         <div className="flex items-center justify-center py-20">
//           <div className="flex flex-col items-center gap-3">
//             <div className="w-10 h-10 border-3 border-indigo-600 border-t-transparent rounded-full animate-spin"></div>
//             <p className="text-gray-500 text-sm">Loading...</p>
//           </div>
//         </div>
//       </div>
//     }>
//       <CheckoutContent />
//     </Suspense>
//   );
// }

'use client';

import { useState, useEffect, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { useSession } from 'next-auth/react';
import { useCart } from '@/context/CartContext';
import {
  CreditCard,
  Truck,
  ShieldCheck,
  Package,
  Clock,
  ChevronRight,
  CheckCircle,
  Building2,
  Home,
  Phone,
  Mail,
  MapPin,
  User,
  DollarSign,
  Wallet,
  Globe,
  FileText,
  ArrowLeft,
  ShoppingBag,
} from 'lucide-react';

function CheckoutContent() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const searchParams = useSearchParams();

  useCart();

  const [loading, setLoading] = useState(false);
  const [orderPlaced, setOrderPlaced] = useState(false);
  const [orderId, setOrderId] = useState(null);

  const [items, setItems] = useState([]);
  const [totalPrice, setTotalPrice] = useState(0);
  const [totalItems, setTotalItems] = useState(0);

  const [paymentMethod, setPaymentMethod] = useState('cod');

  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    phone: '',
    address: '',
    city: '',
    state: '',
    zipCode: '',
    country: 'Pakistan',
    notes: '',
  });

  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/login');
    }
  }, [status, router]);

  useEffect(() => {
    try {
      const itemsParam = searchParams.get('items');

      if (!itemsParam) {
        router.push('/cart');
        return;
      }

      const parsedItems = JSON.parse(
        decodeURIComponent(itemsParam)
      );

      const enrichedItems = parsedItems.map((item) => ({
        ...item,
        productSnapshot: item.productSnapshot || {
          name: item.productName || 'Product',
          thumbnail: item.productThumbnail || '',
          category: item.productCategory || '',
        },
      }));

      setItems(enrichedItems);

      let total = 0;
      let count = 0;

      enrichedItems.forEach((item) => {
        total += Number(item.price || 0) * Number(item.quantity || 0);
        count += Number(item.quantity || 0);
      });

      setTotalPrice(total);
      setTotalItems(count);
    } catch (error) {
      console.error('Error parsing checkout items:', error);
      router.push('/cart');
    }
  }, [searchParams, router]);

  useEffect(() => {
    if (session?.user) {
      setFormData((prev) => ({
        ...prev,
        email: session.user.email || '',
        fullName: session.user.name || '',
      }));
    }
  }, [session]);

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const addressData = {
        fullName: formData.fullName,
        email: formData.email,
        phone: formData.phone,
        address: formData.address,
        city: formData.city,
        state: formData.state,
        zipCode: formData.zipCode,
        country: formData.country,
        notes: formData.notes,
      };

      const itemsData = items.map((item) => ({
        productId: item.productId,
        variant: item.variant,
        quantity: item.quantity,
        price: item.price,
        productSnapshot: item.productSnapshot || {},
      }));

      router.push(
        `/checkout/confirm?items=${encodeURIComponent(
          JSON.stringify(itemsData)
        )}&address=${encodeURIComponent(
          JSON.stringify(addressData)
        )}`
      );
    } catch (error) {
      console.error('Checkout error:', error);
      alert('Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  /* ================= LOADING ================= */

  if (status === 'loading') {
    return (
      <main className="min-h-screen bg-[#fafafa] pt-24">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-12">
          <div className="min-h-[60vh] flex items-center justify-center">
            <div className="w-9 h-9 border-2 border-[#4F39F6]/20 border-t-[#4F39F6] rounded-full animate-spin" />
          </div>
        </div>
      </main>
    );
  }

  /* ================= SUCCESS ================= */

  if (orderPlaced) {
    return (
      <main className="min-h-screen bg-[#fafafa] pt-24 pb-16">
        <div className="max-w-2xl mx-auto px-5 sm:px-8">
          <div className="min-h-[65vh] flex items-center justify-center">
            <div className="w-full bg-white border border-gray-100 rounded-3xl p-8 sm:p-12 text-center">

              <div className="w-16 h-16 mx-auto rounded-2xl bg-green-50 flex items-center justify-center mb-6">
                <CheckCircle className="w-8 h-8 text-green-600" />
              </div>

              <p className="text-xs font-semibold tracking-[0.2em] uppercase text-[#4F39F6] mb-3">
                NOVA
              </p>

              <h1 className="text-2xl sm:text-3xl font-semibold text-gray-900">
                Order placed successfully
              </h1>

              <p className="text-sm text-gray-500 mt-3 leading-6">
                Thank you for shopping with NOVA. We'll
                process your order shortly.
              </p>

              {orderId && (
                <div className="inline-flex items-center gap-2 mt-6 px-4 py-3 rounded-xl bg-gray-50 border border-gray-100">
                  <span className="text-xs text-gray-500">
                    Order ID
                  </span>

                  <span className="text-sm font-bold font-mono text-[#4F39F6]">
                    #{orderId.slice(-8).toUpperCase()}
                  </span>
                </div>
              )}

              <div className="flex flex-col sm:flex-row gap-3 justify-center mt-8">
                <Link
                  href="/orders"
                  className="inline-flex items-center justify-center px-6 py-3.5 rounded-xl bg-[#4F39F6] text-white text-sm font-semibold hover:bg-[#4330d5] transition-colors"
                >
                  View My Orders
                </Link>

                <Link
                  href="/shop"
                  className="inline-flex items-center justify-center px-6 py-3.5 rounded-xl bg-gray-100 text-gray-700 text-sm font-semibold hover:bg-gray-200 transition-colors"
                >
                  Continue Shopping
                </Link>
              </div>

            </div>
          </div>
        </div>
      </main>
    );
  }

  /* ================= EMPTY ================= */

  if (items.length === 0) {
    return (
      <main className="min-h-screen bg-[#fafafa] pt-24 pb-16">
        <div className="max-w-2xl mx-auto px-5 sm:px-8">
          <div className="min-h-[60vh] flex items-center justify-center text-center">

            <div>
              <div className="w-14 h-14 mx-auto rounded-2xl bg-gray-100 flex items-center justify-center mb-5">
                <Package className="w-6 h-6 text-gray-400" />
              </div>

              <h1 className="text-xl font-semibold text-gray-900">
                No items to checkout
              </h1>

              <p className="text-sm text-gray-500 mt-2">
                Please return to your cart and select some
                products.
              </p>

              <Link
                href="/cart"
                className="inline-flex items-center gap-2 mt-6 text-sm font-medium text-[#4F39F6] hover:underline"
              >
                <ArrowLeft className="w-4 h-4" />
                Back to Cart
              </Link>
            </div>

          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#fafafa] pt-24 pb-16">
      <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-12">

        {/* ================= PAGE HEADER ================= */}

        <div className="mb-8">

          <Link
            href="/cart"
            className="inline-flex items-center gap-1.5 text-sm text-gray-500 hover:text-[#4F39F6] transition-colors mb-5"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Cart
          </Link>

          <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">

            <div>
              <p className="text-xs font-semibold tracking-[0.2em] uppercase text-[#4F39F6] mb-2">
                NOVA CHECKOUT
              </p>

              <h1 className="text-3xl sm:text-4xl font-semibold tracking-tight text-gray-900">
                Complete your order
              </h1>

              <p className="text-sm text-gray-500 mt-2">
                Enter your delivery details and choose your
                preferred payment method.
              </p>
            </div>

            <div className="flex items-center gap-2 text-xs text-gray-400">
              <ShieldCheck className="w-4 h-4 text-[#4F39F6]" />
              Secure checkout
            </div>

          </div>
        </div>

        {/* ================= CHECKOUT STEPS ================= */}

        <div className="bg-white border border-gray-100 rounded-2xl p-4 sm:p-5 mb-7">

          <div className="flex items-center justify-between max-w-2xl mx-auto">

            {/* Cart */}
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-full bg-[#4F39F6] text-white flex items-center justify-center text-xs font-bold">
                ✓
              </div>

              <span className="hidden sm:block text-sm font-medium text-gray-700">
                Cart
              </span>
            </div>

            <div className="h-px bg-[#4F39F6]/30 flex-1 mx-3 sm:mx-5" />

            {/* Checkout */}
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-full bg-[#4F39F6] text-white flex items-center justify-center text-xs font-bold">
                2
              </div>

              <span className="hidden sm:block text-sm font-semibold text-[#4F39F6]">
                Checkout
              </span>
            </div>

            <div className="h-px bg-gray-200 flex-1 mx-3 sm:mx-5" />

            {/* Confirm */}
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-full bg-gray-100 text-gray-400 flex items-center justify-center text-xs font-bold">
                3
              </div>

              <span className="hidden sm:block text-sm text-gray-400">
                Confirm
              </span>
            </div>

          </div>
        </div>

        <div className="grid lg:grid-cols-[minmax(0,1fr)_370px] gap-6 lg:gap-8">

          {/* ==================================================
              LEFT
          ================================================== */}

          <div>

            <form onSubmit={handleSubmit}>

              {/* ================= SHIPPING ================= */}

              <section className="bg-white border border-gray-100 rounded-2xl overflow-hidden mb-5">

                <div className="px-5 sm:px-6 py-5 border-b border-gray-100">
                  <div className="flex items-center gap-3">

                    <div className="w-10 h-10 rounded-xl bg-[#4F39F6]/8 flex items-center justify-center">
                      <Truck className="w-5 h-5 text-[#4F39F6]" />
                    </div>

                    <div>
                      <h2 className="text-base sm:text-lg font-semibold text-gray-900">
                        Shipping information
                      </h2>

                      <p className="text-xs text-gray-400 mt-0.5">
                        Where should we deliver your order?
                      </p>
                    </div>

                  </div>
                </div>

                <div className="p-5 sm:p-6">

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-5">

                    {/* Full Name */}
                    <FormField
                      label="Full Name"
                      icon={User}
                      className="md:col-span-2"
                    >
                      <input
                        type="text"
                        name="fullName"
                        value={formData.fullName}
                        onChange={handleChange}
                        required
                        autoComplete="name"
                        placeholder="Your full name"
                        className={inputClass}
                      />
                    </FormField>

                    {/* Email */}
                    <FormField
                      label="Email Address"
                      icon={Mail}
                    >
                      <input
                        type="email"
                        name="email"
                        value={formData.email}
                        onChange={handleChange}
                        required
                        autoComplete="email"
                        placeholder="you@example.com"
                        className={inputClass}
                      />
                    </FormField>

                    {/* Phone */}
                    <FormField
                      label="Phone Number"
                      icon={Phone}
                    >
                      <input
                        type="tel"
                        name="phone"
                        value={formData.phone}
                        onChange={handleChange}
                        required
                        autoComplete="tel"
                        placeholder="03XX-XXXXXXX"
                        className={inputClass}
                      />
                    </FormField>

                    {/* Address */}
                    <FormField
                      label="Delivery Address"
                      icon={MapPin}
                      className="md:col-span-2"
                    >
                      <textarea
                        name="address"
                        value={formData.address}
                        onChange={handleChange}
                        required
                        rows={3}
                        autoComplete="street-address"
                        placeholder="House number, street, area..."
                        className={`${inputClass} resize-none`}
                      />
                    </FormField>

                    {/* City */}
                    <FormField
                      label="City"
                      icon={Building2}
                    >
                      <input
                        type="text"
                        name="city"
                        value={formData.city}
                        onChange={handleChange}
                        required
                        autoComplete="address-level2"
                        placeholder="Lahore"
                        className={inputClass}
                      />
                    </FormField>

                    {/* State */}
                    <FormField
                      label="State / Province"
                      icon={Home}
                    >
                      <input
                        type="text"
                        name="state"
                        value={formData.state}
                        onChange={handleChange}
                        required
                        autoComplete="address-level1"
                        placeholder="Punjab"
                        className={inputClass}
                      />
                    </FormField>

                    {/* Zip */}
                    <FormField
                      label="Postal Code"
                      icon={Package}
                    >
                      <input
                        type="text"
                        name="zipCode"
                        value={formData.zipCode}
                        onChange={handleChange}
                        required
                        autoComplete="postal-code"
                        placeholder="54000"
                        className={inputClass}
                      />
                    </FormField>

                    {/* Country */}
                    <FormField
                      label="Country"
                      icon={Globe}
                    >
                      <select
                        name="country"
                        value={formData.country}
                        onChange={handleChange}
                        required
                        className={inputClass}
                      >
                        <option value="Pakistan">
                          🇵🇰 Pakistan
                        </option>
                        <option value="India">
                          🇮🇳 India
                        </option>
                        <option value="USA">
                          🇺🇸 USA
                        </option>
                        <option value="UK">
                          🇬🇧 United Kingdom
                        </option>
                        <option value="Canada">
                          🇨🇦 Canada
                        </option>
                        <option value="Australia">
                          🇦🇺 Australia
                        </option>
                        <option value="Other">
                          🌍 Other
                        </option>
                      </select>
                    </FormField>

                    {/* Notes */}
                    <FormField
                      label="Order Notes"
                      icon={FileText}
                      optional
                      className="md:col-span-2"
                    >
                      <textarea
                        name="notes"
                        value={formData.notes}
                        onChange={handleChange}
                        rows={3}
                        placeholder="Any special delivery instructions..."
                        className={`${inputClass} resize-none`}
                      />
                    </FormField>

                  </div>
                </div>
              </section>

              {/* ================= PAYMENT ================= */}

              <section className="bg-white border border-gray-100 rounded-2xl overflow-hidden mb-5">

                <div className="px-5 sm:px-6 py-5 border-b border-gray-100">
                  <div className="flex items-center gap-3">

                    <div className="w-10 h-10 rounded-xl bg-[#4F39F6]/8 flex items-center justify-center">
                      <CreditCard className="w-5 h-5 text-[#4F39F6]" />
                    </div>

                    <div>
                      <h2 className="text-base sm:text-lg font-semibold text-gray-900">
                        Payment method
                      </h2>

                      <p className="text-xs text-gray-400 mt-0.5">
                        Choose how you'd like to pay.
                      </p>
                    </div>

                  </div>
                </div>

                <div className="p-5 sm:p-6 space-y-3">

                  {/* COD */}

                  <button
                    type="button"
                    onClick={() => setPaymentMethod('cod')}
                    className={`w-full text-left p-4 rounded-xl border transition-all ${
                      paymentMethod === 'cod'
                        ? 'border-[#4F39F6] bg-[#4F39F6]/[0.035]'
                        : 'border-gray-200 hover:border-gray-300'
                    }`}
                  >
                    <div className="flex items-center gap-4">

                      <div
                        className={`w-5 h-5 rounded-full border-2 flex items-center justify-center flex-shrink-0 ${
                          paymentMethod === 'cod'
                            ? 'border-[#4F39F6]'
                            : 'border-gray-300'
                        }`}
                      >
                        {paymentMethod === 'cod' && (
                          <div className="w-2.5 h-2.5 rounded-full bg-[#4F39F6]" />
                        )}
                      </div>

                      <div className="w-10 h-10 rounded-xl bg-green-50 flex items-center justify-center flex-shrink-0">
                        <DollarSign className="w-5 h-5 text-green-600" />
                      </div>

                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-semibold text-gray-800">
                          Cash on Delivery
                        </p>

                        <p className="text-xs text-gray-400 mt-1">
                          Pay when your order arrives.
                        </p>
                      </div>

                      {paymentMethod === 'cod' && (
                        <CheckCircle className="w-5 h-5 text-[#4F39F6] flex-shrink-0" />
                      )}

                    </div>
                  </button>

                  {/* Online */}

                  <button
                    type="button"
                    onClick={() => setPaymentMethod('coming')}
                    className={`w-full text-left p-4 rounded-xl border transition-all ${
                      paymentMethod === 'coming'
                        ? 'border-[#4F39F6] bg-[#4F39F6]/[0.035]'
                        : 'border-gray-200 hover:border-gray-300'
                    }`}
                  >
                    <div className="flex items-center gap-4">

                      <div
                        className={`w-5 h-5 rounded-full border-2 flex items-center justify-center flex-shrink-0 ${
                          paymentMethod === 'coming'
                            ? 'border-[#4F39F6]'
                            : 'border-gray-300'
                        }`}
                      >
                        {paymentMethod === 'coming' && (
                          <div className="w-2.5 h-2.5 rounded-full bg-[#4F39F6]" />
                        )}
                      </div>

                      <div className="w-10 h-10 rounded-xl bg-purple-50 flex items-center justify-center flex-shrink-0">
                        <Wallet className="w-5 h-5 text-purple-600" />
                      </div>

                      <div className="flex-1 min-w-0">

                        <div className="flex flex-wrap items-center gap-2">
                          <p className="text-sm font-semibold text-gray-800">
                            Online Payment
                          </p>

                          <span className="text-[10px] font-semibold uppercase tracking-wide px-2 py-1 rounded-full bg-gray-100 text-gray-500">
                            Coming Soon
                          </span>
                        </div>

                        <p className="text-xs text-gray-400 mt-1">
                          JazzCash, EasyPaisa, Credit/Debit Card
                        </p>

                      </div>

                    </div>
                  </button>

                </div>
              </section>

              {/* ================= PLACE ORDER ================= */}

              <button
                type="submit"
                disabled={loading}
                className="w-full h-13 min-h-[52px] rounded-xl bg-[#4F39F6] text-white text-sm font-semibold flex items-center justify-center gap-2 hover:bg-[#4330d5] transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading ? (
                  <>
                    <span className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    Processing...
                  </>
                ) : (
                  <>
                    Continue to Confirmation
                    <ChevronRight className="w-5 h-5" />
                  </>
                )}
              </button>

              {/* Trust */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mt-5">

                <TrustItem
                  icon={ShieldCheck}
                  title="Secure Checkout"
                />

                <TrustItem
                  icon={Truck}
                  title="Fast Delivery"
                />

                <TrustItem
                  icon={CheckCircle}
                  title="Quality Guaranteed"
                />

              </div>

            </form>
          </div>

          {/* ==================================================
              RIGHT SUMMARY
          ================================================== */}

          <aside>
            <div className="lg:sticky lg:top-24">

              <div className="bg-white border border-gray-100 rounded-2xl overflow-hidden">

                {/* Summary Header */}

                <div className="px-5 sm:px-6 py-5 border-b border-gray-100">

                  <div className="flex items-center justify-between">

                    <div>
                      <h2 className="text-lg font-semibold text-gray-900">
                        Order Summary
                      </h2>

                      <p className="text-xs text-gray-400 mt-1">
                        {totalItems} item
                        {totalItems !== 1 ? 's' : ''}
                      </p>
                    </div>

                    <div className="w-10 h-10 rounded-xl bg-[#4F39F6]/8 flex items-center justify-center">
                      <ShoppingBagIcon />
                    </div>

                  </div>

                </div>

                {/* Items */}

                <div className="p-5 sm:p-6">

                  <div className="space-y-3 max-h-[300px] overflow-y-auto pr-1">

                    {items.map((item, index) => {
                      const snapshot =
                        item.productSnapshot || {};

                      const thumbnail =
                        snapshot.thumbnail || '';

                      const name =
                        snapshot.name ||
                        item.productName ||
                        'Product';

                      const variantDisplay =
                        Object.values(
                          item.variant || {}
                        ).join(' / ');

                      const productId = item.productId;

                      return (
                        <div
                          key={`${productId}-${index}`}
                          className="flex gap-3"
                        >
                          <Link
                            href={`/product/${productId}`}
                            className="flex-shrink-0"
                          >
                            <div className="relative w-16 h-16 rounded-xl overflow-hidden bg-gray-50 border border-gray-100">

                              {thumbnail ? (
                                <img
                                  src={thumbnail}
                                  alt={name}
                                  className="w-full h-full object-cover"
                                />
                              ) : (
                                <div className="w-full h-full flex items-center justify-center">
                                  <Package className="w-5 h-5 text-gray-300" />
                                </div>
                              )}

                              <span className="absolute -top-1 -right-1 min-w-5 h-5 px-1 rounded-full bg-[#4F39F6] text-white text-[10px] font-bold flex items-center justify-center">
                                {item.quantity}
                              </span>

                            </div>
                          </Link>

                          <div className="flex-1 min-w-0">

                            <Link
                              href={`/product/${productId}`}
                              className="block text-sm font-medium text-gray-800 hover:text-[#4F39F6] transition-colors line-clamp-2"
                            >
                              {name}
                            </Link>

                            {variantDisplay && (
                              <p className="text-[11px] text-gray-400 mt-1 truncate">
                                {variantDisplay}
                              </p>
                            )}

                            <div className="mt-1.5">
                              <span className="text-sm font-semibold text-gray-900">
                                $
                                {(
                                  item.price *
                                  item.quantity
                                ).toFixed(2)}
                              </span>

                              <span className="text-[11px] text-gray-400 ml-2">
                                ${item.price.toFixed(2)} each
                              </span>
                            </div>

                          </div>
                        </div>
                      );
                    })}

                  </div>

                  {/* Totals */}

                  <div className="border-t border-gray-100 mt-5 pt-5 space-y-3">

                    <div className="flex justify-between text-sm">
                      <span className="text-gray-500">
                        Subtotal
                      </span>

                      <span className="font-medium text-gray-800">
                        ${totalPrice.toFixed(2)}
                      </span>
                    </div>

                    <div className="flex justify-between text-sm">
                      <span className="text-gray-500">
                        Delivery
                      </span>

                      <span className="font-semibold text-green-600">
                        Free
                      </span>
                    </div>

                    <div className="flex justify-between text-sm">
                      <span className="text-gray-500">
                        Payment
                      </span>

                      <span className="text-xs font-medium text-gray-600 text-right max-w-[150px]">
                        {paymentMethod === 'cod'
                          ? 'Cash on Delivery'
                          : 'Online Payment'}
                      </span>
                    </div>

                  </div>

                  {/* Total */}

                  <div className="mt-5 pt-5 border-t border-gray-100">

                    <div className="flex items-end justify-between">

                      <div>
                        <p className="text-sm text-gray-500">
                          Total
                        </p>

                        <p className="text-xs text-gray-400 mt-0.5">
                          Including delivery
                        </p>
                      </div>

                      <span className="text-2xl font-bold text-[#4F39F6]">
                        ${totalPrice.toFixed(2)}
                      </span>

                    </div>

                  </div>

                </div>
              </div>

              {/* Security card */}

              <div className="mt-4 bg-white border border-gray-100 rounded-2xl p-5">

                <div className="flex gap-3">

                  <div className="w-9 h-9 rounded-lg bg-green-50 flex items-center justify-center flex-shrink-0">
                    <ShieldCheck className="w-4 h-4 text-green-600" />
                  </div>

                  <div>
                    <p className="text-sm font-semibold text-gray-800">
                      Your information is protected
                    </p>

                    <p className="text-xs text-gray-400 leading-5 mt-1">
                      Your checkout information is used only
                      to process and deliver your order.
                    </p>
                  </div>

                </div>

              </div>

              <Link
                href="/cart"
                className="flex items-center justify-center gap-1.5 mt-4 text-sm text-gray-500 hover:text-[#4F39F6] transition-colors"
              >
                <ArrowLeft className="w-4 h-4" />
                Back to Cart
              </Link>

            </div>
          </aside>

        </div>
      </div>
    </main>
  );
}

/* ============================================================
   REUSABLE FORM FIELD
============================================================ */

function FormField({
  label,
  icon: Icon,
  children,
  optional = false,
  className = '',
}) {
  return (
    <div className={className}>

      <label className="flex items-center gap-1.5 text-sm font-medium text-gray-700 mb-2">
        <Icon className="w-4 h-4 text-gray-400" />
        {label}

        {optional && (
          <span className="text-[11px] font-normal text-gray-400">
            Optional
          </span>
        )}
      </label>

      {children}

    </div>
  );
}

/* ============================================================
   TRUST ITEM
============================================================ */

function TrustItem({ icon: Icon, title }) {
  return (
    <div className="flex items-center justify-center gap-2 py-3 px-3 bg-white border border-gray-100 rounded-xl">
      <Icon className="w-4 h-4 text-[#4F39F6]" />

      <span className="text-[11px] sm:text-xs font-medium text-gray-500">
        {title}
      </span>
    </div>
  );
}

/* ============================================================
   SHOPPING BAG ICON
============================================================ */

function ShoppingBagIcon() {
  return (
    <ShoppingBag
      className="w-5 h-5 text-[#4F39F6]"
    />
  );
}

/* ============================================================
   INPUT STYLE
============================================================ */

const inputClass =
  'w-full px-4 py-3 text-sm text-gray-800 bg-gray-50 border border-gray-200 rounded-xl outline-none placeholder:text-gray-400 focus:bg-white focus:border-[#4F39F6] focus:ring-4 focus:ring-[#4F39F6]/10 transition-all';

/* ============================================================
   PAGE
============================================================ */

export default function CheckoutPage() {
  return (
    <Suspense
      fallback={
        <main className="min-h-screen bg-[#fafafa] pt-24">
          <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-12">
            <div className="min-h-[60vh] flex items-center justify-center">
              <div className="flex flex-col items-center gap-3">
                <div className="w-9 h-9 border-2 border-[#4F39F6]/20 border-t-[#4F39F6] rounded-full animate-spin" />

                <p className="text-sm text-gray-400">
                  Loading checkout...
                </p>
              </div>
            </div>
          </div>
        </main>
      }
    >
      <CheckoutContent />
    </Suspense>
  );
}
'use client';

import { useState } from 'react';
import ProductCard from '@/components/ProductCard';

export default function AddProductPage() {
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  
  // Product basic info
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    category: 'Electronics',
    productType: 'simple',
    price: '',
    stock: '',
    thumbnail: null,
    thumbnailPreview: '',
    gallery: [],
    galleryPreviews: [],
    discount: '0',
    isFeatured: false,
    tags: '',
  });

  // Dynamic attributes (for variant products)
  const [attributes, setAttributes] = useState([]);
  const [newAttribute, setNewAttribute] = useState({ key: '', values: '' });

  // Variants
  const [variants, setVariants] = useState([]);
  const [generating, setGenerating] = useState(false);

  // Smart Fill: Base values for auto-fill
  const [basePrice, setBasePrice] = useState('');
  const [baseStock, setBaseStock] = useState('');

  // Handle basic input change
  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData({
      ...formData,
      [name]: type === 'checkbox' ? checked : value,
    });
  };

  // Handle product type change
  const handleProductTypeChange = (type) => {
    setFormData({ ...formData, productType: type });
    if (type === 'simple') {
      setAttributes([]);
      setVariants([]);
      setBasePrice('');
      setBaseStock('');
    }
  };

  // Handle thumbnail upload
  const handleThumbnailUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setFormData({
          ...formData,
          thumbnail: reader.result,
          thumbnailPreview: reader.result,
        });
      };
      reader.readAsDataURL(file);
    }
  };

  // Handle gallery upload
  const handleGalleryUpload = (e) => {
    const files = Array.from(e.target.files);
    if (files.length === 0) return;

    const readers = files.map((file) => {
      return new Promise((resolve) => {
        const reader = new FileReader();
        reader.onloadend = () => resolve(reader.result);
        reader.readAsDataURL(file);
      });
    });

    Promise.all(readers).then((base64Images) => {
      setFormData({
        ...formData,
        gallery: [...formData.gallery, ...base64Images],
        galleryPreviews: [...formData.galleryPreviews, ...base64Images],
      });
    });
  };

  // Remove gallery image
  const removeGalleryImage = (index) => {
    const newGallery = formData.gallery.filter((_, i) => i !== index);
    const newPreviews = formData.galleryPreviews.filter((_, i) => i !== index);
    setFormData({
      ...formData,
      gallery: newGallery,
      galleryPreviews: newPreviews,
    });
  };

  // Add attribute
  const addAttribute = () => {
    if (!newAttribute.key.trim() || !newAttribute.values.trim()) {
      alert('Please enter both attribute name and values');
      return;
    }

    const values = newAttribute.values.split(',').map(v => v.trim());
    setAttributes([...attributes, { key: newAttribute.key.trim(), values }]);
    setNewAttribute({ key: '', values: '' });
  };

  // Remove attribute
  const removeAttribute = (index) => {
    setAttributes(attributes.filter((_, i) => i !== index));
  };

  // Generate variants with auto-fill
  const generateVariants = () => {
    if (attributes.length === 0) {
      alert('Please add at least one attribute first');
      return;
    }

    setGenerating(true);

    const attributeKeys = attributes.map(a => a.key);
    const attributeValues = attributes.map(a => a.values);

    const combinations = [];
    const generateCombinations = (index, current) => {
      if (index === attributeValues.length) {
        combinations.push({ ...current });
        return;
      }

      for (const value of attributeValues[index]) {
        current[attributeKeys[index]] = value;
        generateCombinations(index + 1, current);
      }
    };

    generateCombinations(0, {});

    const newVariants = combinations.map((attrs) => ({
      attributes: attrs,
      price: parseFloat(basePrice) || 0,
      stock: parseInt(baseStock) || 0,
      sku: '',
      images: [],
    }));

    setVariants(newVariants);
    setGenerating(false);
    setMessage(`✅ ${newVariants.length} variants generated with price $${basePrice || '0'} and stock ${baseStock || '0'}!`);
  };

  // Fill all variants
  const fillAllVariants = (field, value) => {
    const updated = variants.map(v => ({
      ...v,
      [field]: field === 'price' ? parseFloat(value) || 0 : parseInt(value) || 0,
    }));
    setVariants(updated);
    setMessage(`✅ All variants ${field} set to ${value}`);
    setTimeout(() => setMessage(''), 2000);
  };

  // Update variant field
  const updateVariant = (index, field, value) => {
    const updated = [...variants];
    updated[index][field] = value;
    setVariants(updated);
  };

  // Remove variant
  const removeVariant = (index) => {
    setVariants(variants.filter((_, i) => i !== index));
  };

  // Build preview product data
  const getPreviewProduct = () => {
    const minPrice = formData.productType === 'simple' 
      ? parseFloat(formData.price) || 0 
      : variants.length > 0 
        ? Math.min(...variants.map(v => v.price)) 
        : 0;
    
    const maxPrice = formData.productType === 'simple' 
      ? parseFloat(formData.price) || 0 
      : variants.length > 0 
        ? Math.max(...variants.map(v => v.price)) 
        : 0;
    
    const totalStock = formData.productType === 'simple' 
      ? parseInt(formData.stock) || 0 
      : variants.reduce((sum, v) => sum + (v.stock || 0), 0);

    return {
      id: 'preview',
      name: formData.name || 'Product Name',
      description: formData.description || 'No description provided',
      category: formData.category,
      thumbnail: formData.thumbnailPreview || null,
      minPrice,
      maxPrice,
      price: minPrice,
      discount: parseInt(formData.discount) || 0,
      isFeatured: formData.isFeatured,
      stock: totalStock,
      totalStock,
      variants: formData.productType === 'variant' ? variants : [],
    };
  };

  const previewProduct = getPreviewProduct();

  // Submit form
  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage('');

    try {
      if (!formData.thumbnail) {
        setMessage('❌ Please upload a thumbnail image');
        setLoading(false);
        return;
      }

      let payload = {
        name: formData.name,
        description: formData.description,
        category: formData.category,
        thumbnail: formData.thumbnail,
        gallery: formData.gallery,
        productType: formData.productType,
        discount: parseInt(formData.discount) || 0,
        isFeatured: formData.isFeatured,
        tags: formData.tags.split(',').map(t => t.trim()).filter(Boolean),
      };

      if (formData.productType === 'simple') {
        if (!formData.price || parseFloat(formData.price) <= 0) {
          setMessage('❌ Please enter a valid price');
          setLoading(false);
          return;
        }
        if (!formData.stock || parseInt(formData.stock) < 0) {
          setMessage('❌ Please enter a valid stock quantity');
          setLoading(false);
          return;
        }

        payload.price = parseFloat(formData.price);
        payload.stock = parseInt(formData.stock);
        payload.attributes = {};
        payload.variants = [];
      } else {
        if (variants.length === 0) {
          setMessage('❌ Please generate variants first');
          setLoading(false);
          return;
        }

        const invalidVariants = variants.filter(v => v.price <= 0);
        if (invalidVariants.length > 0) {
          setMessage('❌ Please set price for all variants');
          setLoading(false);
          return;
        }

        const attributesObj = {};
        attributes.forEach(attr => {
          attributesObj[attr.key] = attr.values;
        });

        payload.attributes = attributesObj;
        payload.variants = variants.map(v => ({
          attributes: v.attributes,
          price: parseFloat(v.price),
          stock: parseInt(v.stock) || 0,
          sku: v.sku || '',
        }));
        payload.defaultVariant = 0;
      }

      const response = await fetch('/api/products', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const data = await response.json();

      if (response.ok) {
        setMessage('✅ Product created successfully!');
        setFormData({
          name: '',
          description: '',
          category: 'Electronics',
          productType: 'simple',
          price: '',
          stock: '',
          thumbnail: null,
          thumbnailPreview: '',
          gallery: [],
          galleryPreviews: [],
          discount: '0',
          isFeatured: false,
          tags: '',
        });
        setAttributes([]);
        setVariants([]);
        setBasePrice('');
        setBaseStock('');
      } else {
        setMessage('❌ Error: ' + data.message);
      }
    } catch (error) {
      console.error('Submit error:', error);
      setMessage('❌ Something went wrong');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className='m-auto mt-34' style={{ maxWidth: '1200px', padding: '20px' }}>
      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '40px' }}>
        {/* Left: Form */}
        <div>
          <h2>Add Product</h2>

          {message && (
            <div style={{
              padding: '10px',
              background: message.includes('✅') ? '#e8f5e9' : '#ffebee',
              color: message.includes('✅') ? '#2e7d32' : '#c62828',
              borderRadius: '4px',
              marginBottom: '20px'
            }}>
              {message}
            </div>
          )}

          <form onSubmit={handleSubmit}>
            {/* Basic Info */}
            <div style={{ marginBottom: '20px' }}>
              <h3>Basic Information</h3>

              <div style={{ marginBottom: '15px' }}>
                <label style={{ display: 'block', marginBottom: '5px', fontWeight: '600' }}>Product Name *</label>
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  required
                  style={{ width: '100%', padding: '8px 10px', border: '1px solid #ccc', borderRadius: '4px' }}
                />
              </div>

              <div style={{ marginBottom: '15px' }}>
                <label style={{ display: 'block', marginBottom: '5px', fontWeight: '600' }}>Description *</label>
                <textarea
                  name="description"
                  value={formData.description}
                  onChange={handleChange}
                  rows="4"
                  required
                  style={{ width: '100%', padding: '8px 10px', border: '1px solid #ccc', borderRadius: '4px' }}
                />
              </div>

              <div style={{ marginBottom: '15px' }}>
                <label style={{ display: 'block', marginBottom: '5px', fontWeight: '600' }}>Category *</label>
                <select
                  name="category"
                  value={formData.category}
                  onChange={handleChange}
                  style={{ width: '100%', padding: '8px 10px', border: '1px solid #ccc', borderRadius: '4px' }}
                >
                  <option value="Electronics">Electronics</option>
                  <option value="Clothing">Clothing</option>
                  <option value="Books">Books</option>
                  <option value="Home & Garden">Home & Garden</option>
                  <option value="Beauty">Beauty</option>
                  <option value="Sports">Sports</option>
                  <option value="Toys">Toys</option>
                  <option value="Other">Other</option>
                </select>
              </div>

              {/* Product Type Selection */}
              <div style={{ marginBottom: '15px' }}>
                <label style={{ display: 'block', marginBottom: '5px', fontWeight: '600' }}>Product Type *</label>
                <div style={{ display: 'flex', gap: '10px' }}>
                  <button
                    type="button"
                    onClick={() => handleProductTypeChange('simple')}
                    style={{
                      padding: '8px 20px',
                      background: formData.productType === 'simple' ? '#007bff' : '#f5f5f5',
                      color: formData.productType === 'simple' ? 'white' : '#333',
                      border: formData.productType === 'simple' ? '2px solid #007bff' : '1px solid #ddd',
                      borderRadius: '4px',
                      cursor: 'pointer',
                    }}
                  >
                    Simple Product
                  </button>
                  <button
                    type="button"
                    onClick={() => handleProductTypeChange('variant')}
                    style={{
                      padding: '8px 20px',
                      background: formData.productType === 'variant' ? '#007bff' : '#f5f5f5',
                      color: formData.productType === 'variant' ? 'white' : '#333',
                      border: formData.productType === 'variant' ? '2px solid #007bff' : '1px solid #ddd',
                      borderRadius: '4px',
                      cursor: 'pointer',
                    }}
                  >
                    Variant Product
                  </button>
                </div>
              </div>

              {/* Simple Product Fields */}
              {formData.productType === 'simple' && (
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px' }}>
                  <div style={{ marginBottom: '15px' }}>
                    <label style={{ display: 'block', marginBottom: '5px', fontWeight: '600' }}>Price *</label>
                    <input
                      type="number"
                      name="price"
                      value={formData.price}
                      onChange={handleChange}
                      step="0.01"
                      required
                      style={{ width: '100%', padding: '8px 10px', border: '1px solid #ccc', borderRadius: '4px' }}
                    />
                  </div>
                  <div style={{ marginBottom: '15px' }}>
                    <label style={{ display: 'block', marginBottom: '5px', fontWeight: '600' }}>Stock *</label>
                    <input
                      type="number"
                      name="stock"
                      value={formData.stock}
                      onChange={handleChange}
                      required
                      style={{ width: '100%', padding: '8px 10px', border: '1px solid #ccc', borderRadius: '4px' }}
                    />
                  </div>
                </div>
              )}

              <div style={{ marginBottom: '15px' }}>
                <label style={{ display: 'block', marginBottom: '5px', fontWeight: '600' }}>Thumbnail (Main Image) *</label>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleThumbnailUpload}
                  required={!formData.thumbnail}
                  style={{ width: '100%', padding: '6px' }}
                />
                {formData.thumbnailPreview && (
                  <img
                    src={formData.thumbnailPreview}
                    alt="Thumbnail"
                    style={{ width: '100px', height: '100px', objectFit: 'cover', marginTop: '10px', borderRadius: '4px' }}
                  />
                )}
              </div>

              <div style={{ marginBottom: '15px' }}>
                <label style={{ display: 'block', marginBottom: '5px', fontWeight: '600' }}>Gallery Images</label>
                <input
                  type="file"
                  accept="image/*"
                  multiple
                  onChange={handleGalleryUpload}
                  style={{ width: '100%', padding: '6px' }}
                />
                <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', marginTop: '10px' }}>
                  {formData.galleryPreviews.map((src, index) => (
                    <div key={index} style={{ position: 'relative' }}>
                      <img
                        src={src}
                        alt={`Gallery ${index + 1}`}
                        style={{ width: '80px', height: '80px', objectFit: 'cover', borderRadius: '4px', border: '1px solid #ddd' }}
                      />
                      <button
                        type="button"
                        onClick={() => removeGalleryImage(index)}
                        style={{
                          position: 'absolute',
                          top: '-8px',
                          right: '-8px',
                          background: '#c62828',
                          color: 'white',
                          border: 'none',
                          borderRadius: '50%',
                          width: '20px',
                          height: '20px',
                          cursor: 'pointer',
                          fontSize: '12px',
                        }}
                      >
                        ✕
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              <div style={{ marginBottom: '15px' }}>
                <label style={{ display: 'block', marginBottom: '5px', fontWeight: '600' }}>Discount (%)</label>
                <input
                  type="number"
                  name="discount"
                  value={formData.discount}
                  onChange={handleChange}
                  min="0"
                  max="100"
                  style={{ width: '100%', padding: '8px 10px', border: '1px solid #ccc', borderRadius: '4px' }}
                />
              </div>

              <div style={{ marginBottom: '15px' }}>
                <label style={{ display: 'flex', alignItems: 'center', cursor: 'pointer' }}>
                  <input
                    type="checkbox"
                    name="isFeatured"
                    checked={formData.isFeatured}
                    onChange={handleChange}
                    style={{ marginRight: '8px' }}
                  />
                  Featured Product
                </label>
              </div>

              <div style={{ marginBottom: '15px' }}>
                <label style={{ display: 'block', marginBottom: '5px', fontWeight: '600' }}>Tags (comma separated)</label>
                <input
                  type="text"
                  name="tags"
                  value={formData.tags}
                  onChange={handleChange}
                  placeholder="e.g. new, bestselling, sale"
                  style={{ width: '100%', padding: '8px 10px', border: '1px solid #ccc', borderRadius: '4px' }}
                />
              </div>
            </div>

            {/* Attributes & Variants Section */}
            {formData.productType === 'variant' && (
              <>
                <div style={{ marginBottom: '20px', borderTop: '2px solid #eee', paddingTop: '20px' }}>
                  <h3>Attributes (e.g., Color, Size, Storage)</h3>
                  <p style={{ color: '#666', fontSize: '14px', marginBottom: '10px' }}>
                    Add attributes like Color, Size, Storage. Values should be comma-separated.
                  </p>

                  <div style={{ display: 'flex', gap: '10px', marginBottom: '10px' }}>
                    <input
                      type="text"
                      placeholder="Attribute name (e.g., Color)"
                      value={newAttribute.key}
                      onChange={(e) => setNewAttribute({ ...newAttribute, key: e.target.value })}
                      style={{ flex: 1, padding: '8px 10px', border: '1px solid #ccc', borderRadius: '4px' }}
                    />
                    <input
                      type="text"
                      placeholder="Values (e.g., Black, White, Blue)"
                      value={newAttribute.values}
                      onChange={(e) => setNewAttribute({ ...newAttribute, values: e.target.value })}
                      style={{ flex: 2, padding: '8px 10px', border: '1px solid #ccc', borderRadius: '4px' }}
                    />
                    <button
                      type="button"
                      onClick={addAttribute}
                      style={{ padding: '8px 20px', background: '#28a745', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer' }}
                    >
                      Add
                    </button>
                  </div>

                  {attributes.length > 0 && (
                    <div>
                      {attributes.map((attr, index) => (
                        <div key={index} style={{
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center',
                          padding: '8px 12px',
                          background: '#f5f5f5',
                          borderRadius: '4px',
                          marginBottom: '5px'
                        }}>
                          <span><strong>{attr.key}:</strong> {attr.values.join(', ')}</span>
                          <button
                            type="button"
                            onClick={() => removeAttribute(index)}
                            style={{ background: '#dc3545', color: 'white', border: 'none', borderRadius: '4px', padding: '4px 12px', cursor: 'pointer' }}
                          >
                            Remove
                          </button>
                        </div>
                      ))}

                      {/* Smart Fill: Base Values */}
                      <div style={{
                        marginTop: '15px',
                        padding: '15px',
                        background: '#f0f7ff',
                        borderRadius: '8px',
                        border: '1px solid #d0e3ff'
                      }}>
                        <h4 style={{ margin: '0 0 10px 0', fontSize: '14px', color: '#004085' }}>
                          ⚡ Smart Fill — Auto-fill all variants
                        </h4>
                        <div style={{ display: 'flex', gap: '15px', alignItems: 'center', flexWrap: 'wrap' }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                            <label style={{ fontWeight: '600', fontSize: '13px', margin: 0 }}>Price:</label>
                            <input
                              type="number"
                              value={basePrice}
                              onChange={(e) => setBasePrice(e.target.value)}
                              placeholder="e.g. 29.99"
                              step="0.01"
                              style={{ width: '100px', padding: '6px 10px', border: '1px solid #ccc', borderRadius: '4px' }}
                            />
                          </div>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                            <label style={{ fontWeight: '600', fontSize: '13px', margin: 0 }}>Stock:</label>
                            <input
                              type="number"
                              value={baseStock}
                              onChange={(e) => setBaseStock(e.target.value)}
                              placeholder="e.g. 10"
                              style={{ width: '100px', padding: '6px 10px', border: '1px solid #ccc', borderRadius: '4px' }}
                            />
                          </div>
                          <button
                            type="button"
                            onClick={generateVariants}
                            disabled={generating}
                            style={{
                              padding: '8px 24px',
                              background: '#007bff',
                              color: 'white',
                              border: 'none',
                              borderRadius: '4px',
                              cursor: 'pointer',
                              opacity: generating ? 0.6 : 1,
                            }}
                          >
                            {generating ? 'Generating...' : 'Generate Variants'}
                          </button>
                        </div>
                        <p style={{ fontSize: '12px', color: '#666', marginTop: '8px' }}>
                          💡 Set base price and stock, then click Generate to auto-fill all {attributes.reduce((acc, attr) => acc * attr.values.length, 1) || 0} variants
                        </p>
                      </div>
                    </div>
                  )}
                </div>

                {/* Variants Section */}
                {variants.length > 0 && (
                  <div style={{ marginBottom: '20px', borderTop: '2px solid #eee', paddingTop: '20px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
                      <h3 style={{ margin: 0 }}>Variants ({variants.length} combinations)</h3>
                      <div style={{ display: 'flex', gap: '8px' }}>
                        <button
                          type="button"
                          onClick={() => {
                            const price = prompt('Enter price for all variants:');
                            if (price !== null) fillAllVariants('price', price);
                          }}
                          style={{ padding: '4px 14px', background: '#17a2b8', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer', fontSize: '12px' }}
                        >
                          Set All Price
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            const stock = prompt('Enter stock for all variants:');
                            if (stock !== null) fillAllVariants('stock', stock);
                          }}
                          style={{ padding: '4px 14px', background: '#17a2b8', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer', fontSize: '12px' }}
                        >
                          Set All Stock
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            if (confirm('Reset all variants to 0 price and 0 stock?')) {
                              fillAllVariants('price', 0);
                              fillAllVariants('stock', 0);
                            }
                          }}
                          style={{ padding: '4px 14px', background: '#dc3545', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer', fontSize: '12px' }}
                        >
                          Reset All
                        </button>
                      </div>
                    </div>

                    <div style={{ overflowX: 'auto' }}>
                      <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '14px' }}>
                        <thead>
                          <tr style={{ background: '#f5f5f5' }}>
                            {Object.keys(variants[0]?.attributes || {}).map((key) => (
                              <th key={key} style={{ padding: '8px', border: '1px solid #ddd', textAlign: 'left' }}>{key}</th>
                            ))}
                            <th style={{ padding: '8px', border: '1px solid #ddd', textAlign: 'left' }}>Price *</th>
                            <th style={{ padding: '8px', border: '1px solid #ddd', textAlign: 'left' }}>Stock</th>
                            <th style={{ padding: '8px', border: '1px solid #ddd', textAlign: 'left' }}>SKU</th>
                            <th style={{ padding: '8px', border: '1px solid #ddd', textAlign: 'left' }}>Action</th>
                          </tr>
                        </thead>
                        <tbody>
                          {variants.map((variant, index) => {
                            const attrKeys = Object.keys(variant.attributes);
                            return (
                              <tr key={index}>
                                {attrKeys.map((key) => (
                                  <td key={key} style={{ padding: '8px', border: '1px solid #ddd' }}>
                                    {variant.attributes[key]}
                                  </td>
                                ))}
                                <td style={{ padding: '8px', border: '1px solid #ddd' }}>
                                  <input
                                    type="number"
                                    value={variant.price}
                                    onChange={(e) => updateVariant(index, 'price', parseFloat(e.target.value) || 0)}
                                    step="0.01"
                                    required
                                    style={{ width: '80px', padding: '4px', border: '1px solid #ccc', borderRadius: '4px' }}
                                  />
                                </td>
                                <td style={{ padding: '8px', border: '1px solid #ddd' }}>
                                  <input
                                    type="number"
                                    value={variant.stock}
                                    onChange={(e) => updateVariant(index, 'stock', parseInt(e.target.value) || 0)}
                                    style={{ width: '60px', padding: '4px', border: '1px solid #ccc', borderRadius: '4px' }}
                                  />
                                </td>
                                <td style={{ padding: '8px', border: '1px solid #ddd' }}>
                                  <input
                                    type="text"
                                    value={variant.sku}
                                    onChange={(e) => updateVariant(index, 'sku', e.target.value)}
                                    style={{ width: '80px', padding: '4px', border: '1px solid #ccc', borderRadius: '4px' }}
                                  />
                                </td>
                                <td style={{ padding: '8px', border: '1px solid #ddd' }}>
                                  <button
                                    type="button"
                                    onClick={() => removeVariant(index)}
                                    style={{ background: '#dc3545', color: 'white', border: 'none', borderRadius: '4px', padding: '4px 8px', cursor: 'pointer' }}
                                  >
                                    ✕
                                  </button>
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}
              </>
            )}

            <button
              type="submit"
              disabled={loading}
              style={{
                width: '100%',
                padding: '12px',
                background: '#007bff',
                color: 'white',
                border: 'none',
                borderRadius: '4px',
                fontSize: '16px',
                cursor: 'pointer',
                opacity: loading ? 0.6 : 1,
              }}
            >
              {loading ? 'Creating...' : 'Create Product'}
            </button>
          </form>
        </div>

        {/* Right: Live Preview */}
        <div style={{ position: 'sticky', top: '100px', alignSelf: 'start' }}>
          <div style={{
            background: '#f8f9fa',
            borderRadius: '12px',
            padding: '20px',
            border: '1px solid #eee'
          }}>
            <h3 style={{ margin: '0 0 15px 0', fontSize: '16px', fontWeight: '600' }}>
              👁️ Live Preview
            </h3>
            <p style={{ fontSize: '12px', color: '#888', marginBottom: '15px' }}>
              Updates as you fill the form
            </p>

            <ProductCard
              product={previewProduct}
              isInWishlist={false}
              onWishlistToggle={() => {}}
              loading={false}
            />

            {/* Preview Info */}
            <div style={{ marginTop: '15px', fontSize: '12px', color: '#666' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', padding: '4px 0', borderBottom: '1px solid #eee' }}>
                <span>Type:</span>
                <span style={{ fontWeight: '600', textTransform: 'capitalize' }}>{formData.productType}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', padding: '4px 0', borderBottom: '1px solid #eee' }}>
                <span>Price:</span>
                <span style={{ fontWeight: '600' }}>
                  ${previewProduct.minPrice?.toFixed(2) || '0.00'}
                  {previewProduct.maxPrice !== previewProduct.minPrice && ` - $${previewProduct.maxPrice?.toFixed(2)}`}
                </span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', padding: '4px 0' }}>
                <span>Stock:</span>
                <span style={{ fontWeight: '600' }}>{previewProduct.totalStock || 0}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', padding: '4px 0', borderBottom: '1px solid #eee' }}>
                <span>Featured:</span>
                <span style={{ fontWeight: '600', color: formData.isFeatured ? '#d97706' : '#888' }}>
                  {formData.isFeatured ? '✅ Yes' : '❌ No'}
                </span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', padding: '4px 0' }}>
                <span>Discount:</span>
                <span style={{ fontWeight: '600', color: parseInt(formData.discount) > 0 ? '#22c55e' : '#888' }}>
                  {formData.discount}%
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
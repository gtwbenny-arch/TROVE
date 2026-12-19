import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, ImagePlus, Trash2 } from 'lucide-react';
import { CATEGORIES, LOCATIONS } from '../data/seed';
import { useMarketplace } from '../store/MarketplaceContext';
import type {
  CategoryName,
  ProductAvailability,
  ProductCondition,
} from '../types/marketplace';

interface ListingFormPageProps {
  mode: 'create' | 'edit';
}

export function ListingFormPage({ mode }: ListingFormPageProps) {
  const {
    currentUser,
    params,
    getProductById,
    createProduct,
    updateProduct,
    navigate,
    showToast,
  } = useMarketplace();

  const existing = mode === 'edit' && params.productId ? getProductById(params.productId) : undefined;
  const selectableLocations = LOCATIONS.filter((l) => l !== 'All Locations');

  const [title, setTitle] = useState(existing?.title ?? '');
  const [category, setCategory] = useState<CategoryName>(existing?.category ?? 'Electronics');
  const [description, setDescription] = useState(existing?.description ?? '');
  const [price, setPrice] = useState(existing ? String(existing.price) : '');
  const [location, setLocation] = useState(
    existing?.location ?? currentUser?.location ?? selectableLocations[0],
  );
  const [condition, setCondition] = useState<ProductCondition>(existing?.condition ?? 'Used');
  const [availability, setAvailability] = useState<ProductAvailability>(
    existing?.availability ?? 'active',
  );
  const [images, setImages] = useState<string[]>(existing?.images ?? []);
  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (mode === 'edit' && existing) {
      setTitle(existing.title);
      setCategory(existing.category);
      setDescription(existing.description);
      setPrice(String(existing.price));
      setLocation(existing.location);
      setCondition(existing.condition);
      setAvailability(existing.availability);
      setImages(existing.images);
    }
  }, [mode, existing]);

  if (!currentUser) {
    return (
      <div className="mx-auto max-w-xl px-4 py-16 text-center">
        <h1 className="font-display text-2xl font-bold text-ink">
          Sign in to {mode === 'edit' ? 'edit a listing' : 'sell an item'}
        </h1>
        <p className="mt-2 text-sm text-ink-secondary">
          Listings are attached to your demonstration account in browser storage.
        </p>
        <button
          type="button"
          onClick={() => navigate('login')}
          className="mt-6 cursor-pointer rounded-lg bg-brand px-5 py-2.5 text-sm font-medium text-white"
        >
          Go to Login
        </button>
      </div>
    );
  }

  if (mode === 'edit' && !existing) {
    return (
      <div className="mx-auto max-w-xl px-4 py-16 text-center">
        <h1 className="font-display text-2xl font-bold text-ink">Listing not found</h1>
        <button
          type="button"
          onClick={() => navigate('seller-dashboard')}
          className="mt-5 cursor-pointer rounded-lg bg-brand px-4 py-2 text-sm font-medium text-white"
        >
          Back to Seller Dashboard
        </button>
      </div>
    );
  }

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []);
    if (files.length === 0) return;
    files.slice(0, 5 - images.length).forEach((file) => {
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === 'string') {
          setImages((prev) => [...prev, reader.result as string].slice(0, 5));
        }
      };
      reader.readAsDataURL(file);
    });
    e.target.value = '';
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const numericPrice = Number(price);
    if (!title.trim() || !description.trim() || !Number.isFinite(numericPrice) || numericPrice <= 0) {
      showToast('Please complete all required fields with a valid price.', 'error');
      return;
    }

    if (mode === 'edit' && existing) {
      updateProduct(existing.id, {
        title,
        category,
        description,
        price: numericPrice,
        location,
        condition,
        availability,
        images,
      });
      navigate('product', { productId: existing.id });
    } else {
      const created = createProduct({
        title,
        category,
        description,
        price: numericPrice,
        location,
        condition,
        images,
        availability: 'active',
      });
      if (created) navigate('product', { productId: created.id });
    }
  };

  return (
    <div className="mx-auto max-w-3xl px-4 py-8 sm:px-6 lg:px-8">
      <button
        type="button"
        onClick={() => navigate('seller-dashboard')}
        className="mb-4 inline-flex cursor-pointer items-center gap-1.5 text-xs font-medium text-ink-secondary hover:text-ink"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        Back to Seller Dashboard
      </button>

      <div className="rounded-2xl border border-line bg-surface p-6 sm:p-8">
        <h1 className="font-display text-2xl font-bold text-ink sm:text-3xl">
          {mode === 'edit' ? 'Edit Product Listing' : 'Create Product Listing'}
        </h1>
        <p className="mt-1 text-sm text-ink-secondary">
          Listings are saved locally in your browser so buyers can discover, message, and make offers immediately.
        </p>

        <form onSubmit={handleSubmit} className="mt-6 space-y-5">
          <div>
            <label htmlFor="listing-title" className="block text-sm font-medium text-ink">
              Product name
            </label>
            <input
              id="listing-title"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., Sony A7 III Camera Body + 50mm Lens"
              className="mt-1.5 w-full rounded-lg border border-line bg-canvas px-3.5 py-2.5 text-sm text-ink focus:border-brand focus:bg-surface focus:outline-none"
              required
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="listing-cat" className="block text-sm font-medium text-ink">
                Category
              </label>
              <select
                id="listing-cat"
                value={category}
                onChange={(e) => setCategory(e.target.value as CategoryName)}
                className="mt-1.5 w-full rounded-lg border border-line bg-canvas px-3 py-2.5 text-sm text-ink focus:border-brand focus:bg-surface focus:outline-none"
              >
                {CATEGORIES.map((c) => (
                  <option key={c.name} value={c.name}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="listing-price" className="block text-sm font-medium text-ink">
                Price (USD)
              </label>
              <input
                id="listing-price"
                type="number"
                min={1}
                step={1}
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                placeholder="450"
                className="mt-1.5 w-full rounded-lg border border-line bg-canvas px-3.5 py-2.5 font-mono text-sm text-ink tabular-nums focus:border-brand focus:bg-surface focus:outline-none"
                required
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="listing-loc" className="block text-sm font-medium text-ink">
                Location
              </label>
              <select
                id="listing-loc"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                className="mt-1.5 w-full rounded-lg border border-line bg-canvas px-3 py-2.5 text-sm text-ink focus:border-brand focus:bg-surface focus:outline-none"
              >
                {selectableLocations.map((loc) => (
                  <option key={loc} value={loc}>
                    {loc}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <span className="block text-sm font-medium text-ink">Condition</span>
              <div className="mt-1.5 grid grid-cols-2 gap-1 rounded-lg bg-surface-muted p-1">
                {(['New', 'Used'] as const).map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => setCondition(c)}
                    className={`cursor-pointer rounded-md py-2 text-sm font-medium ${
                      condition === c ? 'bg-surface text-ink shadow-xs' : 'text-ink-secondary'
                    }`}
                  >
                    {c}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {mode === 'edit' && (
            <div>
              <label htmlFor="listing-avail" className="block text-sm font-medium text-ink">
                Availability
              </label>
              <select
                id="listing-avail"
                value={availability}
                onChange={(e) => setAvailability(e.target.value as ProductAvailability)}
                className="mt-1.5 w-full rounded-lg border border-line bg-canvas px-3 py-2.5 text-sm text-ink focus:border-brand focus:bg-surface focus:outline-none"
              >
                <option value="active">Active</option>
                <option value="reserved">Reserved</option>
                <option value="sold">Sold</option>
              </select>
            </div>
          )}

          <div>
            <label htmlFor="listing-desc" className="block text-sm font-medium text-ink">
              Description
            </label>
            <textarea
              id="listing-desc"
              rows={5}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Include age, condition notes, included accessories, and preferred pickup or delivery details."
              className="mt-1.5 w-full rounded-lg border border-line bg-canvas px-3.5 py-2.5 text-sm text-ink focus:border-brand focus:bg-surface focus:outline-none"
              required
            />
          </div>

          {/* Local Image Upload */}
          <div>
            <span className="block text-sm font-medium text-ink">
              Product images (local preview, up to 5)
            </span>
            <input
              ref={fileRef}
              type="file"
              accept="image/*"
              multiple
              onChange={handleFileChange}
              className="hidden"
            />
            <div className="mt-2 grid grid-cols-2 gap-3 sm:grid-cols-4">
              {images.map((src, i) => (
                <div
                  key={`${src.slice(0, 24)}-${i}`}
                  className="group relative aspect-[4/3] overflow-hidden rounded-lg border border-line bg-surface-muted"
                >
                  <img
                    src={src}
                    alt={`Upload preview ${i + 1}`}
                    className="h-full w-full object-cover"
                  />
                  <button
                    type="button"
                    onClick={() => setImages((prev) => prev.filter((_, idx) => idx !== i))}
                    aria-label="Remove image"
                    className="absolute right-1.5 top-1.5 cursor-pointer rounded-md bg-ink/80 p-1 text-white"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
              {images.length < 5 && (
                <button
                  type="button"
                  onClick={() => fileRef.current?.click()}
                  className="flex aspect-[4/3] cursor-pointer flex-col items-center justify-center rounded-lg border border-dashed border-line-strong bg-canvas p-3 text-center text-xs text-ink-secondary transition-colors hover:border-brand hover:text-brand"
                >
                  <ImagePlus className="h-5 w-5" />
                  <span className="mt-1.5 font-medium">Upload Image</span>
                </button>
              )}
            </div>
            <p className="mt-1.5 text-xs text-ink-muted">
              Optional: if no image is uploaded, Trove displays a clean category artwork card.
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-end gap-3 border-t border-line pt-5">
            <button
              type="button"
              onClick={() => navigate('seller-dashboard')}
              className="cursor-pointer rounded-lg border border-line px-4 py-2.5 text-sm font-medium text-ink hover:bg-surface-muted"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="cursor-pointer rounded-lg bg-brand px-6 py-2.5 text-sm font-semibold text-white hover:bg-brand-hover"
            >
              {mode === 'edit' ? 'Save Changes' : 'Publish Listing'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

import React, { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  User,
  MapPin,
  Plus,
  Trash2,
  Edit3,
  Package,
  Heart,
  Lock,
  CheckCircle2,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import {
  deleteAddress,
  fetchAddresses,
  saveAddress,
  updateProfile,
} from '../../services/accountService';
import { INDIAN_STATES } from '../../config/constants';
import { isValidIndianMobile, isValidPincode, normalizeIndianMobile } from '../../utils/validation';

const EMPTY_ADDRESS = {
  id: null,
  label: 'Home',
  full_name: '',
  phone: '',
  house_number: '',
  area: '',
  city: '',
  state: 'Maharashtra',
  pincode: '',
  landmark: '',
  is_default: true,
};

export function AccountPage() {
  const { user, profile, refreshProfile, updatePassword } = useAuth();
  const { showToast } = useToast();

  const [fullName, setFullName] = useState(profile?.full_name || '');
  const [phone, setPhone] = useState(profile?.phone || '');
  const [savingProfile, setSavingProfile] = useState(false);

  const [addresses, setAddresses] = useState([]);
  const [addressForm, setAddressForm] = useState(EMPTY_ADDRESS);
  const [showAddressModal, setShowAddressModal] = useState(false);
  const [savingAddress, setSavingAddress] = useState(false);

  const [newPassword, setNewPassword] = useState('');
  const [savingPassword, setSavingPassword] = useState(false);

  useEffect(() => {
    setFullName(profile?.full_name || '');
    setPhone(profile?.phone || '');
  }, [profile]);

  const loadAddresses = useCallback(async () => {
    if (!user) return;
    try {
      const list = await fetchAddresses(user.id);
      setAddresses(list);
    } catch (err) {
      showToast(err.message || 'Could not load addresses', 'error');
    }
  }, [user, showToast]);

  useEffect(() => {
    loadAddresses();
  }, [loadAddresses]);

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    if (phone && !isValidIndianMobile(phone)) {
      return showToast('Enter a valid 10-digit Indian mobile number.', 'error');
    }
    setSavingProfile(true);
    try {
      await updateProfile(user.id, {
        full_name: fullName,
        phone: phone ? normalizeIndianMobile(phone) : '',
      });
      await refreshProfile();
      showToast('Profile details updated.', 'success');
    } catch (err) {
      showToast(err.message || 'Failed to update profile.', 'error');
    } finally {
      setSavingProfile(false);
    }
  };

  const handleOpenNewAddress = () => {
    setAddressForm({
      ...EMPTY_ADDRESS,
      full_name: profile?.full_name || '',
      phone: profile?.phone || '',
      is_default: addresses.length === 0,
    });
    setShowAddressModal(true);
  };

  const handleSaveAddress = async (e) => {
    e.preventDefault();
    if (!isValidIndianMobile(addressForm.phone)) {
      return showToast('Enter a valid 10-digit mobile number.', 'error');
    }
    if (!isValidPincode(addressForm.pincode)) {
      return showToast('Enter a valid 6-digit Indian pincode.', 'error');
    }
    setSavingAddress(true);
    try {
      await saveAddress(user.id, {
        ...addressForm,
        phone: normalizeIndianMobile(addressForm.phone),
      });
      showToast('Delivery address saved.', 'success');
      setShowAddressModal(false);
      await loadAddresses();
    } catch (err) {
      showToast(err.message || 'Failed to save address.', 'error');
    } finally {
      setSavingAddress(false);
    }
  };

  const handleDeleteAddress = async (id) => {
    try {
      await deleteAddress(user.id, id);
      showToast('Address deleted.', 'info');
      await loadAddresses();
    } catch (err) {
      showToast(err.message || 'Could not delete address.', 'error');
    }
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    if (newPassword.length < 8) {
      return showToast('New password must be at least 8 characters.', 'error');
    }
    setSavingPassword(true);
    try {
      await updatePassword(newPassword);
      setNewPassword('');
      showToast('Password updated successfully.', 'success');
    } catch (err) {
      showToast(err.message || 'Failed to update password.', 'error');
    } finally {
      setSavingPassword(false);
    }
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="font-display text-2xl font-extrabold text-brand-950 sm:text-3xl">
            My Account
          </h1>
          <p className="text-sm text-slate-500">
            Manage your profile, mobile number, saved delivery addresses, and security settings
          </p>
        </div>
        <div className="flex gap-2.5">
          <Link
            to="/orders"
            className="inline-flex items-center gap-1.5 rounded-xl bg-brand-700 px-4 py-2 text-xs font-bold text-white hover:bg-brand-800"
          >
            <Package className="h-4 w-4" /> My Order History
          </Link>
          <Link
            to="/wishlist"
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-4 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50"
          >
            <Heart className="h-4 w-4" /> Wishlist
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Profile & Password */}
        <div className="space-y-6 lg:col-span-5">
          <form
            onSubmit={handleSaveProfile}
            className="rounded-2xl border border-slate-200 bg-white p-6 shadow-card"
          >
            <h2 className="flex items-center gap-2 font-display text-lg font-bold text-brand-950">
              <User className="h-5 w-5 text-brand-700" /> Personal Information
            </h2>
            <div className="mt-4 space-y-4">
              <div>
                <label className="mb-1 block text-xs font-bold text-slate-600">Email</label>
                <input
                  type="email"
                  disabled
                  value={user?.email || ''}
                  className="w-full rounded-xl border border-slate-200 bg-slate-100 px-3.5 py-2.5 text-sm text-slate-500"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold text-slate-600">Full Name</label>
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-brand-600 focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold text-slate-600">
                  Mobile Number (10-digit)
                </label>
                <input
                  type="tel"
                  maxLength={13}
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="98XXXXXXXX"
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-brand-600 focus:outline-none"
                />
              </div>
              <button
                type="submit"
                disabled={savingProfile}
                className="w-full rounded-xl bg-brand-700 py-2.5 text-sm font-bold text-white hover:bg-brand-800 disabled:opacity-60"
              >
                {savingProfile ? 'Saving...' : 'Save Profile'}
              </button>
            </div>
          </form>

          <form
            onSubmit={handlePasswordChange}
            className="rounded-2xl border border-slate-200 bg-white p-6 shadow-card"
          >
            <h2 className="flex items-center gap-2 font-display text-lg font-bold text-brand-950">
              <Lock className="h-5 w-5 text-brand-700" /> Account Password
            </h2>
            <div className="mt-4 space-y-3">
              <input
                type="password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="New password (min 8 characters)"
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-brand-600 focus:outline-none"
              />
              <button
                type="submit"
                disabled={savingPassword}
                className="rounded-xl border border-brand-700 px-4 py-2 text-xs font-bold text-brand-800 hover:bg-brand-50 disabled:opacity-60"
              >
                {savingPassword ? 'Updating...' : 'Change Password'}
              </button>
            </div>
          </form>
        </div>

        {/* Saved Addresses */}
        <div className="lg:col-span-7">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-card">
            <div className="flex items-center justify-between">
              <h2 className="flex items-center gap-2 font-display text-lg font-bold text-brand-950">
                <MapPin className="h-5 w-5 text-brand-700" /> Saved Delivery Addresses
              </h2>
              <button
                type="button"
                onClick={handleOpenNewAddress}
                className="inline-flex items-center gap-1.5 rounded-xl bg-fresh-600 px-3.5 py-2 text-xs font-bold text-white hover:bg-fresh-700"
              >
                <Plus className="h-4 w-4" /> Add New Address
              </button>
            </div>

            {addresses.length === 0 ? (
              <div className="mt-6 rounded-2xl border border-dashed border-slate-300 p-8 text-center">
                <p className="text-sm font-medium text-slate-600">
                  You have no saved delivery addresses yet.
                </p>
                <button
                  type="button"
                  onClick={handleOpenNewAddress}
                  className="mt-3 rounded-xl bg-brand-700 px-4 py-2 text-xs font-bold text-white"
                >
                  Add First Address
                </button>
              </div>
            ) : (
              <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
                {addresses.map((addr) => (
                  <div
                    key={addr.id}
                    className={`rounded-2xl border p-4 ${
                      addr.is_default ? 'border-brand-500 bg-brand-50/40' : 'border-slate-200'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="rounded-lg bg-brand-100 px-2.5 py-0.5 text-[11px] font-bold text-brand-800">
                        {addr.label}
                      </span>
                      {addr.is_default && (
                        <span className="inline-flex items-center gap-1 text-[11px] font-bold text-fresh-700">
                          <CheckCircle2 className="h-3.5 w-3.5" /> Default
                        </span>
                      )}
                    </div>
                    <p className="mt-2 font-bold text-slate-900">{addr.full_name}</p>
                    <p className="text-xs text-slate-600">Mobile: {addr.phone}</p>
                    <p className="mt-1.5 text-xs leading-relaxed text-slate-700">
                      {addr.house_number}, {addr.area}, {addr.city}, {addr.state} -{' '}
                      <strong>{addr.pincode}</strong>
                    </p>
                    {addr.landmark && (
                      <p className="mt-0.5 text-xs text-slate-500">Landmark: {addr.landmark}</p>
                    )}

                    <div className="mt-4 flex items-center gap-3 border-t border-slate-100 pt-3">
                      <button
                        type="button"
                        onClick={() => {
                          setAddressForm(addr);
                          setShowAddressModal(true);
                        }}
                        className="inline-flex items-center gap-1 text-xs font-bold text-brand-700 hover:underline"
                      >
                        <Edit3 className="h-3.5 w-3.5" /> Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteAddress(addr.id)}
                        className="inline-flex items-center gap-1 text-xs font-bold text-red-600 hover:underline"
                      >
                        <Trash2 className="h-3.5 w-3.5" /> Delete
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Add / Edit Address Modal */}
      {showAddressModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm">
          <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-3xl bg-white p-6 shadow-2xl">
            <h3 className="font-display text-lg font-extrabold text-brand-950">
              {addressForm.id ? 'Edit Delivery Address' : 'Add Delivery Address'}
            </h3>
            <form onSubmit={handleSaveAddress} className="mt-4 space-y-3 text-sm">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-xs font-bold text-slate-600">Address Label</label>
                  <select
                    value={addressForm.label}
                    onChange={(e) => setAddressForm({ ...addressForm, label: e.target.value })}
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                  >
                    <option value="Home">Home</option>
                    <option value="Work">Work</option>
                    <option value="Family">Family</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold text-slate-600">Pincode (6 digits)</label>
                  <input
                    type="text"
                    required
                    maxLength={6}
                    value={addressForm.pincode}
                    onChange={(e) =>
                      setAddressForm({ ...addressForm, pincode: e.target.value.replace(/\D/g, '') })
                    }
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-bold text-slate-600">Receiver Name</label>
                  <input
                    type="text"
                    required
                    value={addressForm.full_name}
                    onChange={(e) => setAddressForm({ ...addressForm, full_name: e.target.value })}
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold text-slate-600">Mobile Number</label>
                  <input
                    type="tel"
                    required
                    maxLength={13}
                    value={addressForm.phone}
                    onChange={(e) => setAddressForm({ ...addressForm, phone: e.target.value })}
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold text-slate-600">
                  House / Flat / Building Number
                </label>
                <input
                  type="text"
                  required
                  value={addressForm.house_number}
                  onChange={(e) => setAddressForm({ ...addressForm, house_number: e.target.value })}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold text-slate-600">
                  Area / Street / Colony
                </label>
                <input
                  type="text"
                  required
                  value={addressForm.area}
                  onChange={(e) => setAddressForm({ ...addressForm, area: e.target.value })}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-bold text-slate-600">City / Town</label>
                  <input
                    type="text"
                    required
                    value={addressForm.city}
                    onChange={(e) => setAddressForm({ ...addressForm, city: e.target.value })}
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold text-slate-600">State</label>
                  <select
                    value={addressForm.state}
                    onChange={(e) => setAddressForm({ ...addressForm, state: e.target.value })}
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                  >
                    {INDIAN_STATES.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold text-slate-600">Landmark (Optional)</label>
                <input
                  type="text"
                  value={addressForm.landmark}
                  onChange={(e) => setAddressForm({ ...addressForm, landmark: e.target.value })}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
              </div>

              <label className="flex cursor-pointer items-center gap-2 pt-1 text-xs font-semibold text-slate-700">
                <input
                  type="checkbox"
                  checked={addressForm.is_default}
                  onChange={(e) => setAddressForm({ ...addressForm, is_default: e.target.checked })}
                  className="rounded text-brand-700"
                />
                Set as default delivery address
              </label>

              <div className="flex justify-end gap-2 pt-4">
                <button
                  type="button"
                  onClick={() => setShowAddressModal(false)}
                  className="rounded-xl border border-slate-300 px-4 py-2 text-xs font-bold text-slate-700"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={savingAddress}
                  className="rounded-xl bg-brand-700 px-5 py-2 text-xs font-bold text-white hover:bg-brand-800 disabled:opacity-60"
                >
                  {savingAddress ? 'Saving...' : 'Save Address'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

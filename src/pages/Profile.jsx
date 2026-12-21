import { useEffect, useState } from 'react'
import { Camera, Check, Loader2, Lock, Save, User } from 'lucide-react'
import PageHeader from '../components/common/PageHeader'
import {
  changeAdminPassword,
  fetchAdminProfile,
  updateAdminProfile,
} from '../services/adminAuthService'
import { resolveMediaUrl, setAuthSession } from '../services/apiClient'

function Profile({ admin, onProfileUpdated }) {
  const [name, setName] = useState(admin?.name || 'Admin')
  const [email, setEmail] = useState(admin?.email || '')
  const [phone, setPhone] = useState(admin?.phone || '')
  const [avatarFile, setAvatarFile] = useState(null)
  const [avatarPreview, setAvatarPreview] = useState('')
  const [profileSaving, setProfileSaving] = useState(false)
  const [profileFeedback, setProfileFeedback] = useState({ type: '', text: '' })

  const [currentPassword, setCurrentPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [passwordSaving, setPasswordSaving] = useState(false)
  const [passwordFeedback, setPasswordFeedback] = useState({ type: '', text: '' })

  useEffect(() => {
    let active = true
    fetchAdminProfile()
      .then((freshAdmin) => {
        if (!active || !freshAdmin) return
        setName(freshAdmin.name || '')
        setEmail(freshAdmin.email || '')
        setPhone(freshAdmin.phone || '')
        onProfileUpdated?.(freshAdmin)
      })
      .catch(() => {
        // Keep initial cached admin values if offline
      })
    return () => {
      active = false
    }
  }, [onProfileUpdated])

  useEffect(() => {
    return () => {
      if (avatarPreview) URL.revokeObjectURL(avatarPreview)
    }
  }, [avatarPreview])

  const handleAvatarChange = (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    if (avatarPreview) URL.revokeObjectURL(avatarPreview)
    setAvatarFile(file)
    setAvatarPreview(URL.createObjectURL(file))
    e.target.value = ''
  }

  const handleSaveProfile = async (e) => {
    e.preventDefault()
    setProfileSaving(true)
    setProfileFeedback({ type: '', text: '' })

    try {
      const formData = new FormData()
      formData.append('name', name)
      formData.append('email', email)
      formData.append('phone', phone)
      if (avatarFile) {
        formData.append('avatar', avatarFile)
      }

      const updated = await updateAdminProfile(formData)
      onProfileUpdated?.(updated)
      setAvatarFile(null)
      if (avatarPreview) {
        URL.revokeObjectURL(avatarPreview)
        setAvatarPreview('')
      }
      setProfileFeedback({ type: 'success', text: 'Profile updated successfully!' })
      setTimeout(() => setProfileFeedback({ type: '', text: '' }), 3000)
    } catch (err) {
      setProfileFeedback({
        type: 'error',
        text: err.message || 'Failed to update profile.',
      })
    } finally {
      setProfileSaving(false)
    }
  }

  const handleChangePassword = async (e) => {
    e.preventDefault()
    setPasswordFeedback({ type: '', text: '' })

    if (newPassword.length < 6) {
      setPasswordFeedback({
        type: 'error',
        text: 'New password must be at least 6 characters.',
      })
      return
    }

    if (newPassword !== confirmPassword) {
      setPasswordFeedback({
        type: 'error',
        text: 'New password and confirm password do not match.',
      })
      return
    }

    setPasswordSaving(true)
    try {
      const { token } = await changeAdminPassword({ currentPassword, newPassword })
      if (token) setAuthSession({ token })
      setPasswordFeedback({
        type: 'success',
        text: 'Password updated successfully!',
      })
      setCurrentPassword('')
      setNewPassword('')
      setConfirmPassword('')
      setTimeout(() => setPasswordFeedback({ type: '', text: '' }), 3000)
    } catch (err) {
      setPasswordFeedback({
        type: 'error',
        text: err.message || 'Failed to change password.',
      })
    } finally {
      setPasswordSaving(false)
    }
  }

  const displayedAvatar = avatarPreview || resolveMediaUrl(admin?.avatar)
  const initials = (name || 'AD')
    .split(' ')
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase()

  return (
    <div className="mx-auto max-w-[1360px] space-y-5">
      <PageHeader
        title="My Profile & Security"
        subtitle="Update administrator profile photo, details, and account password."
      />

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        {/* Profile Details */}
        <form
          onSubmit={handleSaveProfile}
          className="rounded-2xl border border-[#eee4da] bg-white p-6 shadow-[0_6px_20px_rgba(70,20,25,0.04)]"
        >
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#fce7ea] text-[#7c0a16]">
              <User className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-[#2b1d1b]">Profile Information</h2>
              <p className="text-xs text-[#7c6f68]">Super Admin Account</p>
            </div>
          </div>

          {/* Profile Photo Uploader */}
          <div className="mt-5 flex items-center gap-4 rounded-xl border border-[#f0e7de] bg-[#fcf8f5] p-3.5">
            <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-full border-2 border-[#d6ae65] bg-gradient-to-br from-[#7c0a16] to-[#3d0309] shadow-sm">
              {displayedAvatar ? (
                <img
                  src={displayedAvatar}
                  alt={name}
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center text-base font-bold text-[#f3c66c]">
                  {initials}
                </div>
              )}
            </div>

            <div className="min-w-0 flex-1">
              <p className="text-xs font-semibold text-[#2b1d1b]">Profile Photo</p>
              <p className="text-[11px] text-[#7c6f68]">
                JPG, PNG, or WEBP (max 3MB)
              </p>
              <label className="mt-2 inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-[#d6ae65]/60 bg-white px-3 py-1.5 text-xs font-semibold text-[#7c0a16] transition hover:bg-[#fce7ea]">
                <Camera className="h-3.5 w-3.5" />
                <span>{displayedAvatar ? 'Change Photo' : 'Upload Photo'}</span>
                <input
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  onChange={handleAvatarChange}
                  className="hidden"
                />
              </label>
            </div>
          </div>

          <div className="mt-5 space-y-4">
            <div>
              <label className="block text-xs font-semibold text-[#4b3c38]">
                Full Name
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="mt-1.5 w-full rounded-lg border border-[#e3dbd1] bg-[#f9f6f2] px-3.5 py-2.5 text-sm text-[#2b1d1b] focus:border-[#7c0a16] focus:bg-white focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#4b3c38]">
                Email Address
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="mt-1.5 w-full rounded-lg border border-[#e3dbd1] bg-[#f9f6f2] px-3.5 py-2.5 text-sm text-[#2b1d1b] focus:border-[#7c0a16] focus:bg-white focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#4b3c38]">
                Phone Number
              </label>
              <input
                type="text"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="mt-1.5 w-full rounded-lg border border-[#e3dbd1] bg-[#f9f6f2] px-3.5 py-2.5 text-sm text-[#2b1d1b] focus:border-[#7c0a16] focus:bg-white focus:outline-none"
              />
            </div>

            {profileFeedback.text && (
              <p
                className={`text-xs font-semibold ${
                  profileFeedback.type === 'success'
                    ? 'text-[#15803d]'
                    : 'text-[#b91c1c]'
                }`}
              >
                {profileFeedback.text}
              </p>
            )}

            <button
              type="submit"
              disabled={profileSaving}
              className="inline-flex cursor-pointer items-center gap-2 rounded-lg bg-gradient-to-r from-[#6b0914] to-[#4c040b] px-5 py-2.5 text-xs font-semibold text-white shadow-sm transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-70"
            >
              {profileSaving ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>Saving...</span>
                </>
              ) : profileFeedback.type === 'success' ? (
                <>
                  <Check className="h-4 w-4" />
                  <span>Profile Saved</span>
                </>
              ) : (
                <>
                  <Save className="h-4 w-4" />
                  <span>Save Changes</span>
                </>
              )}
            </button>
          </div>
        </form>

        {/* Change Password */}
        <form
          onSubmit={handleChangePassword}
          className="rounded-2xl border border-[#eee4da] bg-white p-6 shadow-[0_6px_20px_rgba(70,20,25,0.04)]"
        >
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#fdf1dc] text-[#b4690e]">
              <Lock className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-[#2b1d1b]">Change Password</h2>
              <p className="text-xs text-[#7c6f68]">Keep your admin account secure</p>
            </div>
          </div>

          <div className="mt-5 space-y-4">
            <div>
              <label className="block text-xs font-semibold text-[#4b3c38]">
                Current Password
              </label>
              <input
                type="password"
                required
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                placeholder="Enter current password"
                className="mt-1.5 w-full rounded-lg border border-[#e3dbd1] bg-[#f9f6f2] px-3.5 py-2.5 text-sm text-[#2b1d1b] focus:border-[#7c0a16] focus:bg-white focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#4b3c38]">
                New Password
              </label>
              <input
                type="password"
                required
                minLength={6}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="Enter new password"
                className="mt-1.5 w-full rounded-lg border border-[#e3dbd1] bg-[#f9f6f2] px-3.5 py-2.5 text-sm text-[#2b1d1b] focus:border-[#7c0a16] focus:bg-white focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#4b3c38]">
                Confirm New Password
              </label>
              <input
                type="password"
                required
                minLength={6}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Re-enter new password"
                className="mt-1.5 w-full rounded-lg border border-[#e3dbd1] bg-[#f9f6f2] px-3.5 py-2.5 text-sm text-[#2b1d1b] focus:border-[#7c0a16] focus:bg-white focus:outline-none"
              />
            </div>

            {passwordFeedback.text && (
              <p
                className={`text-xs font-semibold ${
                  passwordFeedback.type === 'success'
                    ? 'text-[#15803d]'
                    : 'text-[#b91c1c]'
                }`}
              >
                {passwordFeedback.text}
              </p>
            )}

            <button
              type="submit"
              disabled={passwordSaving}
              className="inline-flex cursor-pointer items-center gap-2 rounded-lg bg-gradient-to-r from-[#6b0914] to-[#4c040b] px-5 py-2.5 text-xs font-semibold text-white shadow-sm transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-70"
            >
              {passwordSaving ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>Updating...</span>
                </>
              ) : (
                <>
                  <Lock className="h-4 w-4" />
                  <span>Update Password</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default Profile

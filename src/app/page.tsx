'use client'

import React, { useState, useEffect, useRef, useCallback } from 'react'
import { createPortal } from 'react-dom'
import { useToast } from '@/hooks/use-toast'

// Types
interface Favorite {
  id: string
  title: string
  url: string
  description?: string
  category: string
  icon?: string
  color?: string
  order: number
  createdAt: number
}

interface Profile {
  id: string
  name: string
  avatar: string
  color: string
  favorites: Favorite[]
  settings: {
    theme: 'light' | 'dark'
  }
  createdAt: number
}

// Categories
const CATEGORIES = [
  { id: 'gaming', name: 'Gaming', emoji: '🎮', color: '#0070D1' },
  { id: 'social', name: 'Social', emoji: '📱', color: '#E91E63' },
  { id: 'work', name: 'Trabajo', emoji: '💼', color: '#FF9800' },
  { id: 'entertainment', name: 'Entretenimiento', emoji: '🎬', color: '#9C27B0' },
  { id: 'education', name: 'Educación', emoji: '📚', color: '#4CAF50' },
  { id: 'shopping', name: 'Shopping', emoji: '🛒', color: '#F44336' },
  { id: 'music', name: 'Música', emoji: '🎵', color: '#00BCD4' },
  { id: 'others', name: 'Otros', emoji: '⭐', color: '#607D8B' },
]

const AVATAR_OPTIONS = ['👤', '🎮', '🚀', '⚡', '🌟', '🎯', '🔥', '💎', '🎭', '🦊', '🐱', '🦄']

const DEFAULT_FAVORITES: Favorite[] = [
  { id: '1', title: 'YouTube', url: 'https://youtube.com', description: 'Plataforma de videos', category: 'entertainment', icon: '▶️', color: '#FF0000', order: 0, createdAt: Date.now() },
  { id: '2', title: 'GitHub', url: 'https://github.com', description: 'Repositorios de código', category: 'work', icon: '🐙', color: '#333', order: 1, createdAt: Date.now() },
  { id: '3', title: 'Twitch', url: 'https://twitch.tv', description: 'Streaming en vivo', category: 'gaming', icon: '💜', color: '#9146FF', order: 2, createdAt: Date.now() },
  { id: '4', title: 'Twitter/X', url: 'https://twitter.com', description: 'Red social', category: 'social', icon: '🐦', color: '#1DA1F2', order: 3, createdAt: Date.now() },
  { id: '5', title: 'Spotify', url: 'https://spotify.com', description: 'Música en streaming', category: 'music', icon: '🎧', color: '#1DB954', order: 4, createdAt: Date.now() },
  { id: '6', title: 'Udemy', url: 'https://udemy.com', description: 'Cursos online', category: 'education', icon: '📖', color: '#A435F0', order: 5, createdAt: Date.now() },
]

const DEFAULT_PROFILE: Profile = {
  id: 'default',
  name: 'Mi Perfil',
  avatar: '👤',
  color: '#0070D1',
  favorites: DEFAULT_FAVORITES,
  settings: { theme: 'dark' },
  createdAt: Date.now(),
}

// Utility functions
const generateId = () => Math.random().toString(36).substring(2, 15)

const getFaviconUrl = (url: string) => {
  try {
    const domain = new URL(url).hostname
    return `https://www.google.com/s2/favicons?domain=${domain}&sz=128`
  } catch {
    return null
  }
}

// Particle Background Component
function ParticleBackground() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  
  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    
    let animationId: number
    const particles: Array<{
      x: number
      y: number
      vx: number
      vy: number
      size: number
      opacity: number
    }> = []
    
    const resize = () => {
      canvas.width = window.innerWidth
      canvas.height = window.innerHeight
    }
    
    const createParticles = () => {
      particles.length = 0
      const count = Math.floor((canvas.width * canvas.height) / 15000)
      for (let i = 0; i < count; i++) {
        particles.push({
          x: Math.random() * canvas.width,
          y: Math.random() * canvas.height,
          vx: (Math.random() - 0.5) * 0.5,
          vy: (Math.random() - 0.5) * 0.5,
          size: Math.random() * 2 + 1,
          opacity: Math.random() * 0.5 + 0.1,
        })
      }
    }
    
    const animate = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height)
      
      particles.forEach((p) => {
        p.x += p.vx
        p.y += p.vy
        
        if (p.x < 0) p.x = canvas.width
        if (p.x > canvas.width) p.x = 0
        if (p.y < 0) p.y = canvas.height
        if (p.y > canvas.height) p.y = 0
        
        ctx.beginPath()
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2)
        ctx.fillStyle = `rgba(0, 212, 255, ${p.opacity})`
        ctx.fill()
      })
      
      // Draw connections
      particles.forEach((p1, i) => {
        particles.slice(i + 1).forEach((p2) => {
          const dx = p1.x - p2.x
          const dy = p1.y - p2.y
          const dist = Math.sqrt(dx * dx + dy * dy)
          
          if (dist < 100) {
            ctx.beginPath()
            ctx.moveTo(p1.x, p1.y)
            ctx.lineTo(p2.x, p2.y)
            ctx.strokeStyle = `rgba(0, 112, 209, ${0.1 * (1 - dist / 100)})`
            ctx.stroke()
          }
        })
      })
      
      animationId = requestAnimationFrame(animate)
    }
    
    resize()
    createParticles()
    animate()
    
    window.addEventListener('resize', () => {
      resize()
      createParticles()
    })
    
    return () => {
      cancelAnimationFrame(animationId)
      window.removeEventListener('resize', resize)
    }
  }, [])
  
  return (
    <canvas
      ref={canvasRef}
      className="fixed inset-0 pointer-events-none z-0"
      style={{ opacity: 0.6 }}
    />
  )
}

// Animated Gradient Background
function GradientBackground({ isDark }: { isDark: boolean }) {
  return (
    <div className="fixed inset-0 z-0 overflow-hidden">
      <div
        className="absolute inset-0"
        style={{
          background: isDark
            ? 'radial-gradient(ellipse at 20% 20%, rgba(0, 112, 209, 0.15) 0%, transparent 50%), radial-gradient(ellipse at 80% 80%, rgba(0, 212, 255, 0.1) 0%, transparent 50%), radial-gradient(ellipse at 50% 50%, rgba(26, 26, 46, 1) 0%, rgba(10, 10, 15, 1) 100%)'
            : 'radial-gradient(ellipse at 20% 20%, rgba(0, 112, 209, 0.1) 0%, transparent 50%), radial-gradient(ellipse at 80% 80%, rgba(0, 212, 255, 0.08) 0%, transparent 50%), linear-gradient(180deg, #f0f4f8 0%, #e2e8f0 100%)',
        }}
      />
      <div
        className="absolute inset-0 animate-pulse"
        style={{
          background: `radial-gradient(circle at 50% 50%, ${isDark ? 'rgba(0, 212, 255, 0.05)' : 'rgba(0, 112, 209, 0.03)'} 0%, transparent 70%)`,
          animationDuration: '4s',
        }}
      />
    </div>
  )
}

// Modal Component
function Modal({
  isOpen,
  onClose,
  children,
  title,
}: {
  isOpen: boolean
  onClose: () => void
  children: React.ReactNode
  title: string
}) {
  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    if (isOpen) {
      document.addEventListener('keydown', handleEscape)
      document.body.style.overflow = 'hidden'
    }
    return () => {
      document.removeEventListener('keydown', handleEscape)
      document.body.style.overflow = ''
    }
  }, [isOpen, onClose])

  if (!isOpen) return null

  return createPortal(
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div
        className="absolute inset-0 bg-black/60 backdrop-blur-sm animate-fade-in"
        onClick={onClose}
      />
      <div
        className="relative w-full max-w-md ps-glass rounded-2xl p-6 animate-slide-up"
        style={{ animationDelay: '0.1s' }}
      >
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-bold text-gradient">{title}</h2>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full flex items-center justify-center hover:bg-white/10 transition-colors"
          >
            ✕
          </button>
        </div>
        {children}
      </div>
    </div>,
    document.body
  )
}

// Profile Selector Component
function ProfileSelector({
  profiles,
  currentProfile,
  onSelect,
  onManage,
}: {
  profiles: Profile[]
  currentProfile: Profile
  onSelect: (id: string) => void
  onManage: () => void
}) {
  const [isOpen, setIsOpen] = useState(false)

  return (
    <div className="relative">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-3 px-4 py-2 rounded-full ps-glass hover:scale-105 transition-transform"
      >
        <div
          className="w-10 h-10 rounded-full flex items-center justify-center text-xl"
          style={{ background: `linear-gradient(135deg, ${currentProfile.color}, ${currentProfile.color}99)` }}
        >
          {currentProfile.avatar}
        </div>
        <span className="font-medium hidden sm:block">{currentProfile.name}</span>
        <svg
          className={`w-4 h-4 transition-transform ${isOpen ? 'rotate-180' : ''}`}
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
        >
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
        </svg>
      </button>

      {isOpen && (
        <>
          <div className="fixed inset-0 z-40" onClick={() => setIsOpen(false)} />
          <div className="absolute right-0 mt-2 w-64 ps-glass rounded-xl p-2 z-50 animate-slide-up">
            {profiles.map((profile) => (
              <button
                key={profile.id}
                onClick={() => {
                  onSelect(profile.id)
                  setIsOpen(false)
                }}
                className={`w-full flex items-center gap-3 p-3 rounded-lg hover:bg-white/10 transition-all ${
                  profile.id === currentProfile.id ? 'bg-white/10 ring-1 ring-[var(--ps-blue)]' : ''
                }`}
              >
                <div
                  className="w-10 h-10 rounded-full flex items-center justify-center text-xl"
                  style={{ background: `linear-gradient(135deg, ${profile.color}, ${profile.color}99)` }}
                >
                  {profile.avatar}
                </div>
                <div className="text-left">
                  <div className="font-medium">{profile.name}</div>
                  <div className="text-xs text-muted-foreground">
                    {profile.favorites.length} favoritos
                  </div>
                </div>
                {profile.id === currentProfile.id && (
                  <span className="ml-auto text-[var(--ps-blue)]">✓</span>
                )}
              </button>
            ))}
            <div className="border-t border-white/10 mt-2 pt-2">
              <button
                onClick={() => {
                  onManage()
                  setIsOpen(false)
                }}
                className="w-full flex items-center gap-2 p-3 rounded-lg hover:bg-white/10 transition-colors text-[var(--ps-blue)]"
              >
                <span>⚙️</span>
                <span>Gestionar perfiles</span>
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  )
}

// Favorite Card Component
function FavoriteCard({
  favorite,
  isSelected,
  onClick,
  onEdit,
  onDelete,
}: {
  favorite: Favorite
  isSelected: boolean
  onClick: () => void
  onEdit: () => void
  onDelete: () => void
}) {
  const [showActions, setShowActions] = useState(false)
  const category = CATEGORIES.find((c) => c.id === favorite.category) || CATEGORIES[7]

  return (
    <div
      className={`relative flex-shrink-0 w-[280px] h-[380px] rounded-2xl cursor-pointer transition-all duration-500 ps-card-3d ps-glass overflow-hidden group ${
        isSelected ? 'scale-110 z-10 ring-2 ring-[var(--ps-blue)]' : 'scale-100 opacity-80 hover:opacity-100'
      }`}
      onClick={onClick}
      onMouseEnter={() => setShowActions(true)}
      onMouseLeave={() => setShowActions(false)}
      style={{
        background: `linear-gradient(180deg, ${favorite.color || category.color}20 0%, transparent 50%)`,
      }}
    >
      {/* Card Content */}
      <div className="absolute inset-0 p-6 flex flex-col">
        {/* Header */}
        <div className="flex items-start justify-between">
          <div
            className="w-16 h-16 rounded-xl flex items-center justify-center text-3xl"
            style={{ background: `linear-gradient(135deg, ${favorite.color || category.color}, ${favorite.color || category.color}99)` }}
          >
            {favorite.icon || category.emoji}
          </div>
          <span
            className="px-3 py-1 rounded-full text-xs font-medium"
            style={{ backgroundColor: `${category.color}30`, color: category.color }}
          >
            {category.name}
          </span>
        </div>

        {/* Body */}
        <div className="flex-1 flex flex-col justify-center">
          <h3 className="text-2xl font-bold mb-2 line-clamp-2">{favorite.title}</h3>
          <p className="text-sm text-muted-foreground line-clamp-3">
            {favorite.description || new URL(favorite.url).hostname}
          </p>
        </div>

        {/* Footer */}
        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          <span>🔗</span>
          <span className="truncate">{new URL(favorite.url).hostname}</span>
        </div>
      </div>

      {/* Hover Actions */}
      <div
        className={`absolute inset-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent flex items-end justify-center pb-8 gap-3 transition-opacity duration-300 ${
          showActions ? 'opacity-100' : 'opacity-0'
        }`}
      >
        <button
          onClick={(e) => {
            e.stopPropagation()
            window.open(favorite.url, '_blank')
          }}
          className="px-6 py-2 rounded-full ps-gradient font-medium text-white hover:scale-105 transition-transform"
        >
          Abrir
        </button>
        <button
          onClick={(e) => {
            e.stopPropagation()
            onEdit()
          }}
          className="px-4 py-2 rounded-full bg-white/20 backdrop-blur hover:bg-white/30 transition-colors"
        >
          ✏️
        </button>
        <button
          onClick={(e) => {
            e.stopPropagation()
            onDelete()
          }}
          className="px-4 py-2 rounded-full bg-red-500/20 backdrop-blur hover:bg-red-500/40 transition-colors text-red-400"
        >
          🗑️
        </button>
      </div>

      {/* Glow Effect */}
      <div
        className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none"
        style={{
          background: `radial-gradient(circle at 50% 50%, ${favorite.color || category.color}30 0%, transparent 70%)`,
        }}
      />
    </div>
  )
}

// Main Carousel Component
function FavoritesCarousel({
  favorites,
  onSelect,
  onEdit,
  onDelete,
}: {
  favorites: Favorite[]
  onSelect: (id: string) => void
  onEdit: (favorite: Favorite) => void
  onDelete: (id: string) => void
}) {
  const containerRef = useRef<HTMLDivElement>(null)
  const [selectedIndex, setSelectedIndex] = useState(0)
  const [isDragging, setIsDragging] = useState(false)
  const [startX, setStartX] = useState(0)
  const [scrollLeft, setScrollLeft] = useState(0)

  const scrollToIndex = useCallback((index: number) => {
    if (!containerRef.current) return
    const card = containerRef.current.children[index + 1] as HTMLElement // +1 for spacer
    if (card) {
      const containerWidth = containerRef.current.offsetWidth
      const cardWidth = card.offsetWidth
      const scrollPosition = card.offsetLeft - (containerWidth - cardWidth) / 2
      containerRef.current.scrollTo({ left: scrollPosition, behavior: 'smooth' })
    }
    setSelectedIndex(index)
    onSelect(favorites[index]?.id || '')
  }, [favorites, onSelect])

  const handleWheel = useCallback((e: React.WheelEvent) => {
    if (!containerRef.current) return
    e.preventDefault()
    const newIndex = Math.max(0, Math.min(favorites.length - 1, selectedIndex + (e.deltaY > 0 ? 1 : -1)))
    scrollToIndex(newIndex)
  }, [favorites.length, selectedIndex, scrollToIndex])

  const handleMouseDown = (e: React.MouseEvent) => {
    if (!containerRef.current) return
    setIsDragging(true)
    setStartX(e.pageX - containerRef.current.offsetLeft)
    setScrollLeft(containerRef.current.scrollLeft)
  }

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isDragging || !containerRef.current) return
    e.preventDefault()
    const x = e.pageX - containerRef.current.offsetLeft
    const walk = (x - startX) * 1.5
    containerRef.current.scrollLeft = scrollLeft - walk
  }

  const handleMouseUp = () => {
    setIsDragging(false)
    if (!containerRef.current) return
    const scrollPosition = containerRef.current.scrollLeft
    const containerWidth = containerRef.current.offsetWidth
    let closestIndex = 0
    let closestDistance = Infinity

    favorites.forEach((_, index) => {
      const card = containerRef.current?.children[index + 1] as HTMLElement
      if (card) {
        const cardCenter = card.offsetLeft + card.offsetWidth / 2
        const containerCenter = scrollPosition + containerWidth / 2
        const distance = Math.abs(cardCenter - containerCenter)
        if (distance < closestDistance) {
          closestDistance = distance
          closestIndex = index
        }
      }
    })
    scrollToIndex(closestIndex)
  }

  if (favorites.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-[400px] text-center">
        <div className="text-6xl mb-4">🎮</div>
        <h3 className="text-2xl font-bold mb-2">No tienes favoritos aún</h3>
        <p className="text-muted-foreground">Agrega tu primer sitio favorito para comenzar</p>
      </div>
    )
  }

  return (
    <div className="relative">
      {/* Navigation Arrows */}
      <button
        onClick={() => scrollToIndex(Math.max(0, selectedIndex - 1))}
        disabled={selectedIndex === 0}
        className={`absolute left-4 top-1/2 -translate-y-1/2 z-20 w-12 h-12 rounded-full ps-glass flex items-center justify-center transition-all ${
          selectedIndex === 0 ? 'opacity-30 cursor-not-allowed' : 'hover:scale-110 hover:bg-white/20'
        }`}
      >
        <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
        </svg>
      </button>
      <button
        onClick={() => scrollToIndex(Math.min(favorites.length - 1, selectedIndex + 1))}
        disabled={selectedIndex === favorites.length - 1}
        className={`absolute right-4 top-1/2 -translate-y-1/2 z-20 w-12 h-12 rounded-full ps-glass flex items-center justify-center transition-all ${
          selectedIndex === favorites.length - 1 ? 'opacity-30 cursor-not-allowed' : 'hover:scale-110 hover:bg-white/20'
        }`}
      >
        <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
        </svg>
      </button>

      {/* Carousel */}
      <div
        ref={containerRef}
        className="flex gap-6 overflow-x-auto hide-scrollbar px-[20vw] py-8 cursor-grab active:cursor-grabbing"
        style={{ scrollSnapType: 'x mandatory' }}
        onWheel={handleWheel}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseUp}
      >
        {/* Left spacer */}
        <div className="flex-shrink-0 w-[calc(50vw-140px)]" />
        
        {favorites.map((favorite, index) => (
          <div key={favorite.id} style={{ scrollSnapAlign: 'center' }}>
            <FavoriteCard
              favorite={favorite}
              isSelected={index === selectedIndex}
              onClick={() => scrollToIndex(index)}
              onEdit={() => onEdit(favorite)}
              onDelete={() => onDelete(favorite.id)}
            />
          </div>
        ))}
        
        {/* Right spacer */}
        <div className="flex-shrink-0 w-[calc(50vw-140px)]" />
      </div>

      {/* Indicators */}
      <div className="flex justify-center gap-2 mt-4">
        {favorites.map((_, index) => (
          <button
            key={index}
            onClick={() => scrollToIndex(index)}
            className={`w-2 h-2 rounded-full transition-all ${
              index === selectedIndex ? 'w-8 bg-[var(--ps-blue)]' : 'bg-white/30 hover:bg-white/50'
            }`}
          />
        ))}
      </div>
    </div>
  )
}

// Favorite Form Component
function FavoriteForm({
  favorite,
  onSave,
  onCancel,
}: {
  favorite?: Favorite | null
  onSave: (data: Partial<Favorite>) => void
  onCancel: () => void
}) {
  const [title, setTitle] = useState(favorite?.title || '')
  const [url, setUrl] = useState(favorite?.url || '')
  const [description, setDescription] = useState(favorite?.description || '')
  const [category, setCategory] = useState(favorite?.category || 'others')
  const [icon, setIcon] = useState(favorite?.icon || '')
  const [color, setColor] = useState(favorite?.color || '#0070D1')

  // Auto-detect favicon when URL changes (using onBlur instead of effect)
  const handleUrlBlur = () => {
    if (!favorite && url) {
      try {
        const favicon = getFaviconUrl(url)
        if (favicon) setIcon(favicon)
      } catch { /* ignore */ }
    }
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!title || !url) return
    onSave({
      title,
      url: url.startsWith('http') ? url : `https://${url}`,
      description,
      category,
      icon,
      color,
    })
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label className="block text-sm font-medium mb-2">Título *</label>
        <input
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/10 focus:border-[var(--ps-blue)] focus:outline-none transition-colors"
          placeholder="Nombre del sitio"
          required
        />
      </div>

      <div>
        <label className="block text-sm font-medium mb-2">URL *</label>
        <input
          type="text"
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/10 focus:border-[var(--ps-blue)] focus:outline-none transition-colors"
          placeholder="https://ejemplo.com"
          required
          onBlur={handleUrlBlur}
        />
      </div>

      <div>
        <label className="block text-sm font-medium mb-2">Descripción</label>
        <input
          type="text"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/10 focus:border-[var(--ps-blue)] focus:outline-none transition-colors"
          placeholder="Breve descripción"
        />
      </div>

      <div>
        <label className="block text-sm font-medium mb-2">Categoría</label>
        <div className="grid grid-cols-4 gap-2">
          {CATEGORIES.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => {
                setCategory(cat.id)
                setColor(cat.color)
              }}
              className={`p-2 rounded-xl text-center transition-all ${
                category === cat.id
                  ? 'ring-2 ring-[var(--ps-blue)] bg-white/10'
                  : 'bg-white/5 hover:bg-white/10'
              }`}
            >
              <span className="text-xl">{cat.emoji}</span>
              <span className="block text-xs mt-1 truncate">{cat.name}</span>
            </button>
          ))}
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium mb-2">Ícono (emoji o URL)</label>
        <div className="flex gap-2">
          {AVATAR_OPTIONS.slice(0, 8).map((emoji) => (
            <button
              key={emoji}
              type="button"
              onClick={() => setIcon(emoji)}
              className={`w-10 h-10 rounded-lg text-xl flex items-center justify-center transition-all ${
                icon === emoji ? 'ring-2 ring-[var(--ps-blue)] bg-white/10' : 'bg-white/5 hover:bg-white/10'
              }`}
            >
              {emoji}
            </button>
          ))}
        </div>
        <input
          type="text"
          value={icon.startsWith('http') || icon.length > 2 ? icon : ''}
          onChange={(e) => setIcon(e.target.value)}
          className="w-full mt-2 px-4 py-3 rounded-xl bg-white/5 border border-white/10 focus:border-[var(--ps-blue)] focus:outline-none transition-colors"
          placeholder="O ingresa una URL de ícono"
        />
      </div>

      <div>
        <label className="block text-sm font-medium mb-2">Color</label>
        <div className="flex gap-2">
          {['#0070D1', '#E91E63', '#FF9800', '#9C27B0', '#4CAF50', '#F44336', '#00BCD4', '#607D8B'].map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => setColor(c)}
              className={`w-8 h-8 rounded-full transition-transform ${
                color === c ? 'scale-125 ring-2 ring-white ring-offset-2 ring-offset-black' : 'hover:scale-110'
              }`}
              style={{ backgroundColor: c }}
            />
          ))}
        </div>
      </div>

      <div className="flex gap-3 pt-4">
        <button
          type="button"
          onClick={onCancel}
          className="flex-1 py-3 rounded-xl bg-white/10 hover:bg-white/20 transition-colors"
        >
          Cancelar
        </button>
        <button
          type="submit"
          className="flex-1 py-3 rounded-xl ps-gradient font-medium text-white hover:opacity-90 transition-opacity"
        >
          {favorite ? 'Guardar cambios' : 'Agregar favorito'}
        </button>
      </div>
    </form>
  )
}

// Profile Manager Component
function ProfileManager({
  profiles,
  currentProfile,
  onAdd,
  onEdit,
  onDelete,
  onSelect,
  onClose,
}: {
  profiles: Profile[]
  currentProfile: Profile
  onAdd: (profile: Partial<Profile>) => void
  onEdit: (id: string, profile: Partial<Profile>) => void
  onDelete: (id: string) => void
  onSelect: (id: string) => void
  onClose: () => void
}) {
  const [isAdding, setIsAdding] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [name, setName] = useState('')
  const [avatar, setAvatar] = useState('👤')
  const [color, setColor] = useState('#0070D1')

  const handleSave = () => {
    if (!name) return
    if (editingId) {
      onEdit(editingId, { name, avatar, color })
      setEditingId(null)
    } else {
      onAdd({ name, avatar, color })
      setIsAdding(false)
    }
    setName('')
    setAvatar('👤')
    setColor('#0070D1')
  }

  const startEdit = (profile: Profile) => {
    setEditingId(profile.id)
    setName(profile.name)
    setAvatar(profile.avatar)
    setColor(profile.color)
    setIsAdding(false)
  }

  const cancelEdit = () => {
    setEditingId(null)
    setIsAdding(false)
    setName('')
    setAvatar('👤')
    setColor('#0070D1')
  }

  return (
    <div className="space-y-4">
      {/* Profile List */}
      <div className="space-y-2">
        {profiles.map((profile) => (
          <div
            key={profile.id}
            className={`flex items-center gap-4 p-4 rounded-xl transition-all ${
              profile.id === currentProfile.id ? 'bg-[var(--ps-blue)]/20 ring-1 ring-[var(--ps-blue)]' : 'bg-white/5'
            }`}
          >
            {editingId === profile.id ? (
              <>
                <div className="flex gap-2">
                  {AVATAR_OPTIONS.slice(0, 6).map((a) => (
                    <button
                      key={a}
                      onClick={() => setAvatar(a)}
                      className={`w-8 h-8 rounded-full text-lg ${avatar === a ? 'ring-2 ring-[var(--ps-blue)]' : ''}`}
                    >
                      {a}
                    </button>
                  ))}
                </div>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="flex-1 px-3 py-2 rounded-lg bg-white/10 focus:outline-none"
                  placeholder="Nombre del perfil"
                />
                <div className="flex gap-1">
                  {['#0070D1', '#E91E63', '#4CAF50', '#FF9800'].map((c) => (
                    <button
                      key={c}
                      onClick={() => setColor(c)}
                      className={`w-6 h-6 rounded-full ${color === c ? 'ring-2 ring-white' : ''}`}
                      style={{ backgroundColor: c }}
                    />
                  ))}
                </div>
                <button onClick={handleSave} className="px-4 py-2 rounded-lg bg-green-500 text-white">
                  ✓
                </button>
                <button onClick={cancelEdit} className="px-4 py-2 rounded-lg bg-white/10">
                  ✕
                </button>
              </>
            ) : (
              <>
                <div
                  className="w-12 h-12 rounded-full flex items-center justify-center text-2xl"
                  style={{ background: `linear-gradient(135deg, ${profile.color}, ${profile.color}99)` }}
                >
                  {profile.avatar}
                </div>
                <div className="flex-1">
                  <div className="font-medium">{profile.name}</div>
                  <div className="text-xs text-muted-foreground">
                    {profile.favorites.length} favoritos
                  </div>
                </div>
                {profile.id === currentProfile.id && (
                  <span className="px-3 py-1 rounded-full bg-[var(--ps-blue)]/20 text-[var(--ps-blue)] text-sm">
                    Activo
                  </span>
                )}
                <button
                  onClick={() => startEdit(profile)}
                  className="p-2 rounded-lg hover:bg-white/10 transition-colors"
                >
                  ✏️
                </button>
                {profiles.length > 1 && (
                  <button
                    onClick={() => onDelete(profile.id)}
                    className="p-2 rounded-lg hover:bg-red-500/20 text-red-400 transition-colors"
                  >
                    🗑️
                  </button>
                )}
              </>
            )}
          </div>
        ))}
      </div>

      {/* Add New Profile */}
      {isAdding ? (
        <div className="p-4 rounded-xl bg-white/5 space-y-4">
          <div className="flex gap-2 justify-center">
            {AVATAR_OPTIONS.map((a) => (
              <button
                key={a}
                onClick={() => setAvatar(a)}
                className={`w-10 h-10 rounded-full text-xl transition-transform ${
                  avatar === a ? 'scale-125 ring-2 ring-[var(--ps-blue)]' : 'hover:scale-110'
                }`}
              >
                {a}
              </button>
            ))}
          </div>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full px-4 py-3 rounded-xl bg-white/10 focus:outline-none"
            placeholder="Nombre del nuevo perfil"
          />
          <div className="flex gap-2 justify-center">
            {['#0070D1', '#E91E63', '#4CAF50', '#FF9800', '#9C27B0', '#00BCD4'].map((c) => (
              <button
                key={c}
                onClick={() => setColor(c)}
                className={`w-8 h-8 rounded-full transition-transform ${
                  color === c ? 'scale-125 ring-2 ring-white' : 'hover:scale-110'
                }`}
                style={{ backgroundColor: c }}
              />
            ))}
          </div>
          <div className="flex gap-3">
            <button
              onClick={cancelEdit}
              className="flex-1 py-3 rounded-xl bg-white/10 hover:bg-white/20 transition-colors"
            >
              Cancelar
            </button>
            <button
              onClick={handleSave}
              disabled={!name}
              className="flex-1 py-3 rounded-xl ps-gradient font-medium text-white disabled:opacity-50"
            >
              Crear perfil
            </button>
          </div>
        </div>
      ) : (
        profiles.length < 5 && (
          <button
            onClick={() => setIsAdding(true)}
            className="w-full py-4 rounded-xl border-2 border-dashed border-white/20 hover:border-[var(--ps-blue)] hover:bg-white/5 transition-all flex items-center justify-center gap-2"
          >
            <span className="text-2xl">+</span>
            <span>Nuevo perfil</span>
          </button>
        )
      )}

      <button onClick={onClose} className="w-full py-3 rounded-xl bg-white/10 hover:bg-white/20 transition-colors">
        Cerrar
      </button>
    </div>
  )
}

// Main Component
export default function Home() {
  const { toast } = useToast()
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null)
  
  // Modals
  const [showAddModal, setShowAddModal] = useState(false)
  const [showProfileModal, setShowProfileModal] = useState(false)
  const [editingFavorite, setEditingFavorite] = useState<Favorite | null>(null)
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null)

  // Initialize data from localStorage using lazy initialization
  const getInitialProfiles = (): Profile[] => {
    if (typeof window === 'undefined') return [DEFAULT_PROFILE]
    const saved = localStorage.getItem('ps5-favorites-profiles')
    if (saved) {
      try {
        const parsed = JSON.parse(saved)
        if (Array.isArray(parsed) && parsed.length > 0) return parsed
      } catch { /* ignore */ }
    }
    return [DEFAULT_PROFILE]
  }

  const getInitialProfileId = (profiles: Profile[]): string => {
    if (typeof window === 'undefined') return 'default'
    const savedId = localStorage.getItem('ps5-favorites-current-profile')
    if (savedId && profiles.find((p) => p.id === savedId)) return savedId
    return profiles[0]?.id || 'default'
  }

  const [profiles, setProfiles] = useState<Profile[]>(getInitialProfiles)
  const [currentProfileId, setCurrentProfileId] = useState<string>(() => getInitialProfileId(profiles))
  const [isDark, setIsDark] = useState(() => {
    if (typeof window === 'undefined') return true
    const saved = localStorage.getItem('ps5-favorites-theme')
    return saved ? saved === 'dark' : true
  })

  // Get current profile
  const currentProfile = profiles.find((p) => p.id === currentProfileId) || profiles[0]

  // Filter favorites
  const filteredFavorites = currentProfile.favorites.filter((f) => {
    const matchesSearch = f.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      f.description?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      f.url.toLowerCase().includes(searchQuery.toLowerCase())
    const matchesCategory = !selectedCategory || f.category === selectedCategory
    return matchesSearch && matchesCategory
  })

  // Save to localStorage
  useEffect(() => {
    localStorage.setItem('ps5-favorites-profiles', JSON.stringify(profiles))
    localStorage.setItem('ps5-favorites-current-profile', currentProfileId)
    localStorage.setItem('ps5-favorites-theme', isDark ? 'dark' : 'light')
  }, [profiles, currentProfileId, isDark])

  // Apply theme
  useEffect(() => {
    document.documentElement.classList.toggle('dark', isDark)
  }, [isDark])

  // Profile handlers
  const handleSelectProfile = (id: string) => {
    setCurrentProfileId(id)
    const profile = profiles.find((p) => p.id === id)
    if (profile) {
      setIsDark(profile.settings.theme === 'dark')
    }
  }

  const handleAddProfile = (data: Partial<Profile>) => {
    const newProfile: Profile = {
      id: generateId(),
      name: data.name || 'Nuevo Perfil',
      avatar: data.avatar || '👤',
      color: data.color || '#0070D1',
      favorites: [],
      settings: { theme: 'dark' },
      createdAt: Date.now(),
    }
    setProfiles([...profiles, newProfile])
    toast({ title: 'Perfil creado', description: `Se creó el perfil "${newProfile.name}"` })
  }

  const handleEditProfile = (id: string, data: Partial<Profile>) => {
    setProfiles(profiles.map((p) => (p.id === id ? { ...p, ...data } : p)))
    toast({ title: 'Perfil actualizado' })
  }

  const handleDeleteProfile = (id: string) => {
    if (profiles.length <= 1) return
    const newProfiles = profiles.filter((p) => p.id !== id)
    setProfiles(newProfiles)
    if (currentProfileId === id) {
      setCurrentProfileId(newProfiles[0].id)
    }
    toast({ title: 'Perfil eliminado' })
  }

  // Favorite handlers
  const handleAddFavorite = (data: Partial<Favorite>) => {
    const newFavorite: Favorite = {
      id: generateId(),
      title: data.title || '',
      url: data.url || '',
      description: data.description,
      category: data.category || 'others',
      icon: data.icon,
      color: data.color,
      order: currentProfile.favorites.length,
      createdAt: Date.now(),
    }
    setProfiles(profiles.map((p) =>
      p.id === currentProfileId
        ? { ...p, favorites: [...p.favorites, newFavorite] }
        : p
    ))
    setShowAddModal(false)
    toast({ title: 'Favorito agregado', description: `Se agregó "${newFavorite.title}"` })
  }

  const handleEditFavorite = (data: Partial<Favorite>) => {
    if (!editingFavorite) return
    setProfiles(profiles.map((p) =>
      p.id === currentProfileId
        ? {
            ...p,
            favorites: p.favorites.map((f) =>
              f.id === editingFavorite.id ? { ...f, ...data, updatedAt: Date.now() } : f
            ),
          }
        : p
    ))
    setEditingFavorite(null)
    toast({ title: 'Favorito actualizado' })
  }

  const handleDeleteFavorite = (id: string) => {
    setProfiles(profiles.map((p) =>
      p.id === currentProfileId
        ? { ...p, favorites: p.favorites.filter((f) => f.id !== id) }
        : p
    ))
    setDeleteConfirmId(null)
    toast({ title: 'Favorito eliminado' })
  }

  // Toggle theme
  const toggleTheme = () => {
    const newTheme = !isDark
    setIsDark(newTheme)
    setProfiles(profiles.map((p) =>
      p.id === currentProfileId
        ? { ...p, settings: { ...p.settings, theme: newTheme ? 'dark' : 'light' } }
        : p
    ))
  }

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'n' && (e.metaKey || e.ctrlKey)) {
        e.preventDefault()
        setShowAddModal(true)
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [])

  return (
    <main className="relative min-h-screen overflow-hidden">
      {/* Backgrounds */}
      <GradientBackground isDark={isDark} />
      <ParticleBackground />

      {/* Header */}
      <header className="relative z-10 flex items-center justify-between px-6 py-4">
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl ps-gradient flex items-center justify-center text-xl">
              🎮
            </div>
            <h1 className="text-2xl font-bold text-gradient hidden sm:block">Favorites Hub</h1>
          </div>
        </div>

        <div className="flex items-center gap-4">
          {/* Search */}
          <div className="relative hidden sm:block">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Buscar favoritos..."
              className="w-64 px-4 py-2 pl-10 rounded-full ps-glass bg-transparent focus:outline-none focus:ring-2 focus:ring-[var(--ps-blue)]"
            />
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground">
              🔍
            </span>
          </div>

          {/* Theme Toggle */}
          <button
            onClick={toggleTheme}
            className="w-10 h-10 rounded-full ps-glass flex items-center justify-center hover:scale-110 transition-transform"
          >
            {isDark ? '🌙' : '☀️'}
          </button>

          {/* Profile Selector */}
          <ProfileSelector
            profiles={profiles}
            currentProfile={currentProfile}
            onSelect={handleSelectProfile}
            onManage={() => setShowProfileModal(true)}
          />
        </div>
      </header>

      {/* Category Filters */}
      <div className="relative z-10 px-6 py-4">
        <div className="flex gap-2 overflow-x-auto hide-scrollbar pb-2">
          <button
            onClick={() => setSelectedCategory(null)}
            className={`px-4 py-2 rounded-full whitespace-nowrap transition-all ${
              !selectedCategory
                ? 'ps-gradient text-white'
                : 'ps-glass hover:bg-white/10'
            }`}
          >
            Todos
          </button>
          {CATEGORIES.map((cat) => (
            <button
              key={cat.id}
              onClick={() => setSelectedCategory(cat.id)}
              className={`px-4 py-2 rounded-full whitespace-nowrap transition-all ${
                selectedCategory === cat.id
                  ? 'ps-gradient text-white'
                  : 'ps-glass hover:bg-white/10'
              }`}
            >
              {cat.emoji} {cat.name}
            </button>
          ))}
        </div>
      </div>

      {/* Main Carousel */}
      <section className="relative z-10 py-8">
        <FavoritesCarousel
          favorites={filteredFavorites}
          onSelect={() => {}}
          onEdit={(fav) => setEditingFavorite(fav)}
          onDelete={(id) => setDeleteConfirmId(id)}
        />
      </section>

      {/* Quick Stats */}
      <section className="relative z-10 px-6 py-8">
        <div className="flex justify-center gap-8">
          <div className="text-center">
            <div className="text-3xl font-bold text-gradient">{currentProfile.favorites.length}</div>
            <div className="text-sm text-muted-foreground">Favoritos</div>
          </div>
          <div className="text-center">
            <div className="text-3xl font-bold text-gradient">
              {new Set(currentProfile.favorites.map((f) => f.category)).size}
            </div>
            <div className="text-sm text-muted-foreground">Categorías</div>
          </div>
          <div className="text-center">
            <div className="text-3xl font-bold text-gradient">{profiles.length}</div>
            <div className="text-sm text-muted-foreground">Perfiles</div>
          </div>
        </div>
      </section>

      {/* Add Button */}
      <button
        onClick={() => setShowAddModal(true)}
        className="fixed bottom-8 right-8 w-16 h-16 rounded-full ps-gradient text-white text-3xl flex items-center justify-center shadow-lg hover:scale-110 transition-transform animate-pulse-glow z-20"
        title="Agregar favorito (Ctrl+N)"
      >
        +
      </button>

      {/* Add/Edit Favorite Modal */}
      <Modal
        isOpen={showAddModal || !!editingFavorite}
        onClose={() => {
          setShowAddModal(false)
          setEditingFavorite(null)
        }}
        title={editingFavorite ? 'Editar favorito' : 'Agregar favorito'}
      >
        <FavoriteForm
          favorite={editingFavorite}
          onSave={editingFavorite ? handleEditFavorite : handleAddFavorite}
          onCancel={() => {
            setShowAddModal(false)
            setEditingFavorite(null)
          }}
        />
      </Modal>

      {/* Profile Manager Modal */}
      <Modal
        isOpen={showProfileModal}
        onClose={() => setShowProfileModal(false)}
        title="Gestionar perfiles"
      >
        <ProfileManager
          profiles={profiles}
          currentProfile={currentProfile}
          onAdd={handleAddProfile}
          onEdit={handleEditProfile}
          onDelete={handleDeleteProfile}
          onSelect={handleSelectProfile}
          onClose={() => setShowProfileModal(false)}
        />
      </Modal>

      {/* Delete Confirmation Modal */}
      <Modal
        isOpen={!!deleteConfirmId}
        onClose={() => setDeleteConfirmId(null)}
        title="Confirmar eliminación"
      >
        <div className="text-center space-y-4">
          <div className="text-5xl">🗑️</div>
          <p>¿Estás seguro de que quieres eliminar este favorito?</p>
          <div className="flex gap-3">
            <button
              onClick={() => setDeleteConfirmId(null)}
              className="flex-1 py-3 rounded-xl bg-white/10 hover:bg-white/20 transition-colors"
            >
              Cancelar
            </button>
            <button
              onClick={() => deleteConfirmId && handleDeleteFavorite(deleteConfirmId)}
              className="flex-1 py-3 rounded-xl bg-red-500 text-white hover:bg-red-600 transition-colors"
            >
              Eliminar
            </button>
          </div>
        </div>
      </Modal>

      {/* Install PWA Prompt */}
      <InstallPWAPrompt />
    </main>
  )
}

// PWA Install Prompt Component
function InstallPWAPrompt() {
  const [deferredPrompt, setDeferredPrompt] = useState<any>(null)
  const [showPrompt, setShowPrompt] = useState(() => {
    // Check if already installed on initial render
    if (typeof window === 'undefined') return false
    return !window.matchMedia('(display-mode: standalone)').matches
  })

  useEffect(() => {
    const handler = (e: Event) => {
      e.preventDefault()
      setDeferredPrompt(e)
      setShowPrompt(true)
    }

    window.addEventListener('beforeinstallprompt', handler)

    return () => window.removeEventListener('beforeinstallprompt', handler)
  }, [])

  const handleInstall = async () => {
    if (!deferredPrompt) return
    deferredPrompt.prompt()
    const { outcome } = await deferredPrompt.userChoice
    if (outcome === 'accepted') {
      setShowPrompt(false)
    }
    setDeferredPrompt(null)
  }

  if (!showPrompt) return null

  return (
    <div className="fixed bottom-24 right-8 ps-glass rounded-2xl p-4 z-30 max-w-xs animate-slide-up">
      <div className="flex items-start gap-3">
        <div className="text-3xl">📲</div>
        <div>
          <h4 className="font-bold">Instalar App</h4>
          <p className="text-sm text-muted-foreground">
            Instala Favorites Hub para un acceso rápido
          </p>
        </div>
      </div>
      <div className="flex gap-2 mt-3">
        <button
          onClick={() => setShowPrompt(false)}
          className="flex-1 py-2 rounded-lg bg-white/10 hover:bg-white/20 transition-colors text-sm"
        >
          Ahora no
        </button>
        <button
          onClick={handleInstall}
          className="flex-1 py-2 rounded-lg ps-gradient text-white text-sm"
        >
          Instalar
        </button>
      </div>
    </div>
  )
}

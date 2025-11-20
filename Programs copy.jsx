import React, { useState, useEffect, useRef, useMemo } from 'react'
import CourseDetail from '../programs/CourseDetail'
import './Programs.css'
import Particles from '../programs/Particles.jsx'

function Programs() {
  // --- UI state
  const [searchQuery, setSearchQuery] = useState('')
  const [debouncedSearch, setDebouncedSearch] = useState('')
  const [selectedCategory, setSelectedCategory] = useState('All')
  const [selectedLevel, setSelectedLevel] = useState('All')
  const [selectedDuration, setSelectedDuration] = useState('All')
  const [sortBy, setSortBy] = useState('Featured')
  const [isFiltersOpen, setIsFiltersOpen] = useState(false)
  const [selectedCourse, setSelectedCourse] = useState(null)

  // contact form states
  const [selectedType, setSelectedType] = useState(0) // 0 => Course, 1 => Internship
  const [selectedProgram, setSelectedProgram] = useState(null)
  const [otherProgram, setOtherProgram] = useState('')

  // refs
  const searchBarRef = useRef(null)
  const programsRef = useRef(null)
  const cardImagesRef = useRef(new Set())

  // --- Programs data (move to JSON/file if you'd like)
  const programs = [
    {
      id: 1,
      title: 'Business Analyst Internship Program',
      summary: 'Master data-driven decision making and business intelligence tools to drive organizational success.',
      category: 'Business',
      level: 'Beginner',
      duration: '3 months',
      rating: 4.8,
      skills: ['SQL', 'Tableau', 'Excel', 'Analytics'],
      thumbnail: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=1200&q=80'
    },
    {
      id: 2,
      title: 'Front-End Development Internship',
      summary: 'Build stunning user interfaces with React, TypeScript, and modern CSS frameworks.',
      category: 'Development',
      level: 'Intermediate',
      duration: '4 months',
      rating: 4.9,
      skills: ['React', 'TypeScript', 'CSS', 'JavaScript'],
      thumbnail: 'https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=1200&q=80'
    },
    {
      id: 3,
      title: 'Ethical Hacking with Kali Linux',
      summary: 'Learn offensive security techniques and penetration testing methodologies ethically.',
      category: 'Cybersecurity',
      level: 'Advanced',
      duration: '5 months',
      rating: 4.7,
      skills: ['Kali Linux', 'Penetration Testing', 'Security', 'Networking'],
      thumbnail: 'https://images.unsplash.com/photo-1555949963-ff9fe0c870eb?auto=format&fit=crop&w=1200&q=80'
    },
    {
      id: 4,
      title: 'Full Stack Development Internship',
      summary: 'Master both frontend and backend technologies to build complete web applications from scratch.',
      category: 'Development',
      level: 'Intermediate',
      duration: '6 months',
      rating: 4.9,
      skills: ['Node.js', 'MongoDB', 'React', 'Express'],
      thumbnail: 'https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=1200&q=80'
    },
    {
      id: 5,
      title: 'AI & Machine Learning Internship Program',
      summary: 'Dive deep into artificial intelligence, neural networks, and predictive modeling.',
      category: 'Data Science',
      level: 'Advanced',
      duration: '6 months',
      rating: 4.8,
      skills: ['Python', 'TensorFlow', 'Neural Networks', 'ML'],
      thumbnail: 'https://images.unsplash.com/photo-1508385082359-f38ae991e8f2?auto=format&fit=crop&w=1200&q=80'
    },
    {
      id: 6,
      title: 'Data Analyst Internship',
      summary: 'Transform raw data into actionable insights using statistical analysis and visualization.',
      category: 'Data Science',
      level: 'Beginner',
      duration: '3 months',
      rating: 4.6,
      skills: ['Python', 'Pandas', 'Power BI', 'Statistics'],
      thumbnail: 'https://images.unsplash.com/photo-1543286386-713bdd548da4?auto=format&fit=crop&w=1200&q=80'
    },
    {
      id: 7,
      title: 'Offensive Cyber Security Internship',
      summary: 'Master advanced security testing and vulnerability assessment techniques.',
      category: 'Cybersecurity',
      level: 'Advanced',
      duration: '5 months',
      rating: 4.8,
      skills: ['Pentesting', 'Metasploit', 'Wireshark', 'Cryptography'],
      thumbnail: 'https://images.unsplash.com/photo-1605902711622-cfb43c44367e?auto=format&fit=crop&w=1200&q=80'
    },
    {
      id: 8,
      title: 'Data Science Internship',
      summary: 'Learn to extract valuable insights from complex datasets using advanced analytics.',
      category: 'Data Science',
      level: 'Intermediate',
      duration: '4 months',
      rating: 4.7,
      skills: ['Python', 'R', 'Machine Learning', 'Big Data'],
      thumbnail: 'https://images.unsplash.com/photo-1555949963-aa79dcee981c?auto=format&fit=crop&w=1200&q=80'
    },
    {
      id: 9,
      title: 'Web Development Internship',
      summary: 'Build responsive, modern web applications using latest technologies and best practices.',
      category: 'Development',
      level: 'Beginner',
      duration: '3 months',
      rating: 4.6,
      skills: ['HTML', 'CSS', 'JavaScript', 'Responsive Design'],
      thumbnail: 'https://images.unsplash.com/photo-1498050108023-c5249f4df085?auto=format&fit=crop&w=1200&q=80'
    }
  ]

  // --- Debounce search input
  useEffect(() => {
    const id = setTimeout(() => setDebouncedSearch(searchQuery.trim().toLowerCase()), 250)
    return () => clearTimeout(id)
  }, [searchQuery])

  // --- Filter + Sort (memoized)
  const filteredPrograms = useMemo(() => {
    const q = debouncedSearch
    const filtered = programs.filter(program => {
      const matchesSearch =
        !q ||
        program.title.toLowerCase().includes(q) ||
        program.summary.toLowerCase().includes(q) ||
        program.skills.some(skill => skill.toLowerCase().includes(q))

      const matchesCategory = selectedCategory === 'All' || program.category === selectedCategory
      const matchesLevel = selectedLevel === 'All' || program.level === selectedLevel
      const matchesDuration = selectedDuration === 'All' || program.duration === selectedDuration

      return matchesSearch && matchesCategory && matchesLevel && matchesDuration
    })

    const sorted = filtered.slice().sort((a, b) => {
      if (sortBy === 'Rating') return b.rating - a.rating
      if (sortBy === 'Duration') {
        const aMonths = parseInt(a.duration, 10) || 0
        const bMonths = parseInt(b.duration, 10) || 0
        return aMonths - bMonths
      }
      return 0
    })

    return sorted
  }, [programs, debouncedSearch, selectedCategory, selectedLevel, selectedDuration, sortBy])

  // --- Sticky search bar behavior
  useEffect(() => {
    const handleScroll = () => {
      if (!searchBarRef.current) return
      const scrollTop = window.pageYOffset || document.documentElement.scrollTop
      searchBarRef.current.classList.toggle('scrolled', scrollTop > 100)
    }
    window.addEventListener('scroll', handleScroll, { passive: true })
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  // --- Parallax effect (using refs)
  useEffect(() => {
    let ticking = false
    const onScroll = () => {
      if (ticking) return
      ticking = true
      requestAnimationFrame(() => {
        cardImagesRef.current.forEach(img => {
          if (!img || !img.getBoundingClientRect) return
          const rect = img.getBoundingClientRect()
          const viewportCenter = window.innerHeight / 2
          const cardCenter = rect.top + rect.height / 2
          const distanceFromCenter = viewportCenter - cardCenter
          const parallax = distanceFromCenter * 0.05
          img.style.transform = `translateY(${parallax}px)`
        })
        ticking = false
      })
    }

    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => {
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
    }
  }, [filteredPrograms])

  // --- IntersectionObserver for fade-in
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            entry.target.classList.add('visible')
            observer.unobserve(entry.target)
          }
        })
      },
      { threshold: 0.12 }
    )

    const cards = programsRef.current?.querySelectorAll('.program-card') || []
    cards.forEach(card => observer.observe(card))

    return () => observer.disconnect()
  }, [filteredPrograms])

  // --- keyboard: close modal on Escape
  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') setSelectedCourse(null)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  // --- render stars
  const renderStars = (rating) => {
    const fullStars = Math.floor(rating)
    const hasHalf = rating % 1 >= 0.5
    const stars = []
    for (let i = 0; i < fullStars; i++) stars.push(<span key={`full-${i}`} className="star filled" aria-hidden>★</span>)
    if (hasHalf) stars.push(<span key="half" className="star half" aria-hidden>★</span>)
    const empty = 5 - Math.ceil(rating)
    for (let i = 0; i < empty; i++) stars.push(<span key={`empty-${i}`} className="star" aria-hidden>★</span>)
    return stars
  }

  // --- clear filters
  const clearFilters = () => {
    setSelectedCategory('All')
    setSelectedLevel('All')
    setSelectedDuration('All')
    setSortBy('Featured')
    setSearchQuery('')
  }

  // --- image fallback
  const handleImageError = (e) => {
    e.currentTarget.src = 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="800" height="450"><rect width="100%" height="100%" fill="%23e6e6e6"/><text x="50%" y="50%" dominant-baseline="middle" text-anchor="middle" fill="%23999" font-family="Arial" font-size="20">Image unavailable</text></svg>'
  }

  // --- contact submit handler
  const handleContactSubmit = (e) => {
    e.preventDefault()
    const programValue = selectedProgram === 'Other' ? otherProgram : selectedProgram
    if (!programValue) {
      alert('Please select or enter a program.')
      return
    }
    const form = e.target
    const name = form.querySelector('#name')?.value?.trim()
    const email = form.querySelector('#email')?.value?.trim()
    const message = form.querySelector('#project-details')?.value?.trim()
    if (!name || !email || !message) {
      alert('Please fill in all required fields.')
      return
    }

    console.log({ type: selectedType === 0 ? 'Course' : 'Internship', program: programValue, name, email, message })
    alert('Inquiry submitted — we will reach out within 12 hours.')
    setSelectedProgram(null)
    setOtherProgram('')
    form.reset()
  }

  // keyboard nav for service tags (simple)
  const handleServiceTagKey = (e, idx, optionsLength) => {
    if (e.key === 'ArrowRight') {
      const next = (idx + 1) % optionsLength
      e.target.parentElement.children[next].focus()
    } else if (e.key === 'ArrowLeft') {
      const prev = (idx - 1 + optionsLength) % optionsLength
      e.target.parentElement.children[prev].focus()
    }
  }

  return (
    <div className="programs-page">

<div style={{ 
  width: '100%', 
  height: '100vh', 
  position: 'fixed',
  top: 0,
  left: 0,
  zIndex: -1,
  overflow: 'hidden'
 }}>
  <Particles
    particleCount={300}
    particleSpread={15}
    speed={0.15}
    particleBaseSize={120}
    moveParticlesOnHover={true}
    alphaParticles={true}
    disableRotation={false}
    particleHoverFactor={2}
    sizeRandomness={0.8}
  />
</div>
      {/* Hero */}
      

      <section className="collections-banner">
        <div className="collections-content">
          <h2 className="collections-title">
            <span className="text-white">Our</span>
            <span className="text-orange"> Collections</span>
          </h2>
          <p className="collections-subtitle">
            Browse our carefully curated collections of professional camera gear
          </p>
        </div>
      </section>

      {/* Search & Filters */}
      <div ref={searchBarRef} className="search-filter-bar">
        <div className="search-filter-container">
          <div className="search-wrapper" role="search" aria-label="Search programs">
            <svg className="search-icon" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
              <circle cx="11" cy="11" r="8"></circle>
              <path d="m21 21-4.35-4.35"></path>
            </svg>
            <input
              type="text"
              placeholder="Search programs, tags, skills…"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="search-input"
              aria-label="Search programs"
            />
            {searchQuery && <button className="clear-search" onClick={() => setSearchQuery('')} aria-label="Clear search">✕</button>}
          </div>

          <div className="filters-desktop" aria-hidden={isFiltersOpen}>
            <select value={selectedCategory} onChange={(e) => setSelectedCategory(e.target.value)} className="filter-select" aria-label="Filter by category">
              <option value="All">All Categories</option>
              <option value="Business">Business</option>
              <option value="Development">Development</option>
              <option value="Cybersecurity">Cybersecurity</option>
              <option value="Data Science">Data Science</option>
            </select>

            <select value={selectedLevel} onChange={(e) => setSelectedLevel(e.target.value)} className="filter-select" aria-label="Filter by level">
              <option value="All">All Levels</option>
              <option value="Beginner">Beginner</option>
              <option value="Intermediate">Intermediate</option>
              <option value="Advanced">Advanced</option>
            </select>

            <select value={selectedDuration} onChange={(e) => setSelectedDuration(e.target.value)} className="filter-select" aria-label="Filter by duration">
              <option value="All">All Durations</option>
              <option value="3 months">3 months</option>
              <option value="4 months">4 months</option>
              <option value="5 months">5 months</option>
              <option value="6 months">6 months</option>
            </select>

            <select value={sortBy} onChange={(e) => setSortBy(e.target.value)} className="sort-select" aria-label="Sort programs">
              <option value="Featured">Featured</option>
              <option value="Rating">Highest Rated</option>
              <option value="Duration">Shortest Duration</option>
            </select>

            <button className="clear-filters" onClick={clearFilters} aria-label="Clear filters">Reset</button>
          </div>

          <button
            className="mobile-filter-toggle"
            onClick={() => setIsFiltersOpen(prev => !prev)}
            aria-pressed={isFiltersOpen}
            aria-label="Toggle filters"
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
              <polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3"></polygon>
            </svg>
            Filters
          </button>
        </div>

        {/* Mobile filters panel */}
        <div className={`mobile-filters-panel ${isFiltersOpen ? 'active' : ''}`} role={isFiltersOpen ? 'region' : undefined} aria-hidden={!isFiltersOpen}>
          <select value={selectedCategory} onChange={(e) => setSelectedCategory(e.target.value)} className="filter-select">
            <option value="All">All Categories</option>
            <option value="Business">Business</option>
            <option value="Development">Development</option>
            <option value="Cybersecurity">Cybersecurity</option>
            <option value="Data Science">Data Science</option>
          </select>

          <select value={selectedLevel} onChange={(e) => setSelectedLevel(e.target.value)} className="filter-select">
            <option value="All">All Levels</option>
            <option value="Beginner">Beginner</option>
            <option value="Intermediate">Intermediate</option>
            <option value="Advanced">Advanced</option>
          </select>

          <select value={selectedDuration} onChange={(e) => setSelectedDuration(e.target.value)} className="filter-select">
            <option value="All">All Durations</option>
            <option value="3 months">3 months</option>
            <option value="4 months">4 months</option>
            <option value="5 months">5 months</option>
            <option value="6 months">6 months</option>
          </select>

          <select value={sortBy} onChange={(e) => setSortBy(e.target.value)} className="sort-select">
            <option value="Featured">Featured</option>
            <option value="Rating">Highest Rated</option>
            <option value="Duration">Shortest Duration</option>
          </select>
        </div>
      </div>

      {/* Programs Grid */}
      <section ref={programsRef} className="programs-section" aria-labelledby="programs-heading">
        <h2 id="programs-heading" className="visually-hidden">Available Programs</h2>
        <div className="programs-container">
          <div className="programs-grid" aria-live="polite">
            {filteredPrograms.map((program, index) => (
              <article
                key={program.id}
                className="program-card"
                style={{
                  animationDelay: `${index * 0.08}s`,
                  zIndex: filteredPrograms.length - index
                }}
              >
                <div className="program-card-image" aria-hidden>
                  <img
                    ref={(el) => {
                      if (el) cardImagesRef.current.add(el)
                      else {
                        cardImagesRef.current.forEach(node => {
                          if (!document.contains(node)) cardImagesRef.current.delete(node)
                        })
                      }
                    }}
                    src={program.thumbnail}
                    alt={`${program.title} thumbnail`}
                    loading="lazy"
                    onError={handleImageError}
                    className="thumbnail-img"
                  />
                </div>

                <div className="program-card-content">
                  <h3 className="program-card-title">{program.title}</h3>
                  <p className="program-card-summary">{program.summary}</p>

                  <div className="program-rating" aria-label={`Rating ${program.rating} out of 5`}>
                    <div className="stars">{renderStars(program.rating)}</div>
                    <span className="rating-value">{program.rating}</span>
                  </div>

                  <div className="program-skills" aria-hidden>
                    {program.skills.map((skill, skillIndex) => (
                      <span key={skillIndex} className="skill-badge">{skill}</span>
                    ))}
                  </div>

                  <div className="program-meta">
                    <span className="program-level">{program.level}</span>
                    <span className="program-duration">{program.duration}</span>
                  </div>

                  <div className="card-actions">
                    <button
                      className="learn-more-btn"
                      onClick={() => setSelectedCourse(program)}
                      aria-label={`Learn more about ${program.title}`}
                    >
                      Learn More
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>

          {filteredPrograms.length === 0 && (
            <div className="no-results" role="status" aria-live="polite">
              <p>No programs found matching your criteria.</p>
            </div>
          )}
        </div>
      </section>

      {/* Curved Divider */}
      <div className="curved-divider" aria-hidden>
        <svg viewBox="0 0 1440 100" preserveAspectRatio="none" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path d="M0 50 Q360 0 720 50 T1440 50 L1440 100 L0 100 Z" fill="#064B45"/>
        </svg>
      </div>
  
      {/* Contact Section */}
      <h1 style={{justifyContent:'center'}}>Contact us</h1>
      <section className="contact-section" aria-labelledby="contact-heading">
        
        <div className="contact-container">
        
       
          <div className="contact-modal">
            <div className="contact-left" aria-hidden>
              <h2 className="contact-title">Get in touch with us</h2>

              <ul className="contact-benefits">
                <li><span className="checkmark">✓</span><span>We will respond within 12 hours</span></li>
                <li><span className="checkmark">✓</span><span>Scholarship & EMI options available</span></li>
                <li><span className="checkmark">✓</span><span>1:1 mentor-guided learning support</span></li>
              </ul>

              <div className="contact-email">
                <a href="mailto:admissions@eduacademy.com">admissions@eduacademy.com</a>
              </div>

              <div className="booking-prompt">
                <p>Want to talk to an admissions counselor?</p>
                <button type="button" className="book-call-btn">Book a free call</button>
              </div>
            </div>

            <div className="contact-right">
              <form className="contact-form" onSubmit={handleContactSubmit}>
                <div className="form-group">
                  <label htmlFor="type">I am interested in</label>
                  <div className="service-tags" role="tablist" aria-label="Select service type">
                    {["Course", "Internship"].map((type, idx) => (
                      <button
                        key={idx}
                        type="button"
                        className={`service-tag ${selectedType === idx ? "active" : ""}`}
                        onClick={() => setSelectedType(idx)}
                        onKeyDown={(e) => handleServiceTagKey(e, idx, 2)}
                        aria-pressed={selectedType === idx}
                      >
                        {type}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="form-group">
                  <label htmlFor="program">Program*</label>
                  <div className="service-tags" role="list">
                    {(
                      selectedType === 0
                        ? ["Full-Stack Development", "UI/UX Design", "Data Science", "Other"]
                        : ["Frontend Internship", "Backend Internship", "DS Internship", "Other"]
                    ).map((program, idx) => (
                      <button
                        key={idx}
                        type="button"
                        className={`service-tag ${selectedProgram === program ? "active" : ""}`}
                        onClick={() => { setSelectedProgram(program); if (program !== 'Other') setOtherProgram('') }}
                        role="listitem"
                      >
                        {program}
                      </button>
                    ))}
                  </div>

                  {selectedProgram === 'Other' && (
                    <div className="form-group other-program">
                      <label htmlFor="other-program-input" className="visually-hidden">Specify program</label>
                      <input
                        id="other-program-input"
                        type="text"
                        placeholder="Please specify the program"
                        value={otherProgram}
                        onChange={(e) => setOtherProgram(e.target.value)}
                        required
                      />
                    </div>
                  )}

                  <input type="hidden" name="program" value={selectedProgram === 'Other' ? (otherProgram || '') : (selectedProgram || '')} />
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label htmlFor="name">Full name*</label>
                    <input type="text" id="name" required />
                  </div>

                  <div className="form-group">
                    <label htmlFor="email">Email*</label>
                    <input type="email" id="email" required />
                  </div>
                </div>

                <div className="form-group">
                  <label htmlFor="project-details">Tell us your goal*</label>
                  <textarea id="project-details" rows="5" required></textarea>
                </div>

                <button type="submit" className="submit-btn">Submit inquiry</button>
              </form>
            </div>
          </div>
        </div>
      </section>

      {/* Course Detail Modal */}
      {selectedCourse && (
        <CourseDetail course={selectedCourse} onClose={() => setSelectedCourse(null)} />
      )}
    </div>
  )
}

export default Programs

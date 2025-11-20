import React, { useState, useEffect, useRef, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import './Programs.css';
import Particles from '../programs/Particles.jsx';
import CourseDetail from '../programs/CourseDetail';

function Programs() {
  const navigate = useNavigate();
  const [programs, setPrograms] = useState([]);
  const [selectedCourse, setSelectedCourse] = useState(null);

  // Search and filter state
  const [searchQuery, setSearchQuery] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [selectedLevel, setSelectedLevel] = useState('All');
  const [selectedDuration, setSelectedDuration] = useState('All');
  const [sortBy, setSortBy] = useState('Featured');
  const [isFiltersOpen, setIsFiltersOpen] = useState(false);

  // Contact section state
  const [selectedType, setSelectedType] = useState(0); // 0 = Course, 1 = Internship
  const [selectedProgram, setSelectedProgram] = useState('');
  const [otherProgram, setOtherProgram] = useState('');

  const searchBarRef = useRef(null);
  const programsRef = useRef(null);
  const cardImagesRef = useRef(new Set());

  // Debounce search input
  useEffect(() => {
    const id = setTimeout(() => setDebouncedSearch(searchQuery.trim().toLowerCase()), 250);
    return () => clearTimeout(id);
  }, [searchQuery]);

  // Fetch programs from backend
  useEffect(() => {
    const fetchPrograms = async () => {
      try {
        const response = await fetch('http://localhost:5000/api/programs');
        const data = await response.json();
        setPrograms(data || []);
      } catch (error) {
        console.error('Error fetching programs:', error);
        // Fallback to local data if API fails
        setPrograms([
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
          // Add more default programs as needed
        ]);
      }
    };

    fetchPrograms();
  }, []);

  // Clear all filters
  const clearFilters = () => {
    setSelectedCategory('All');
    setSelectedLevel('All');
    setSelectedDuration('All');
    setSortBy('Featured');
    setSearchQuery('');
  };

  // Close filters when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (searchBarRef.current && !searchBarRef.current.contains(event.target)) {
        setIsFiltersOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  // Handle image error (fallback thumbnail)
  const handleImageError = (e) => {
    e.target.src = '/placeholder-program-thumbnail.jpg';
  };

  // Render rating stars
  const renderStars = (rating) => {
    const stars = [];
    const rounded = Math.round(rating || 0);

    for (let i = 1; i <= 5; i++) {
      stars.push(
        <span
          key={i}
          className={i <= rounded ? 'star filled' : 'star'}
          aria-hidden="true"
        >
          ★
        </span>
      );
    }
    return stars;
  };

  // Filter + sort programs
  const filteredPrograms = useMemo(() => {
    let result = [...programs];
    const q = debouncedSearch;

    const filtered = result.filter(program => {
      const matchesSearch =
        !q ||
        program.title.toLowerCase().includes(q) ||
        program.summary.toLowerCase().includes(q) ||
        (program.skills || []).some(skill => skill.toLowerCase().includes(q));

      const matchesCategory = selectedCategory === 'All' || program.category === selectedCategory;
      const matchesLevel = selectedLevel === 'All' || program.level === selectedLevel;
      const matchesDuration = selectedDuration === 'All' || program.duration === selectedDuration;

      return matchesSearch && matchesCategory && matchesLevel && matchesDuration;
    });

    const sorted = [...filtered].sort((a, b) => {
      if (sortBy === 'Rating') return (b.rating || 0) - (a.rating || 0);
      if (sortBy === 'Duration') {
        const aMonths = parseInt(a.duration, 10) || 0;
        const bMonths = parseInt(b.duration, 10) || 0;
        return aMonths - bMonths;
      }
      return 0;
    });

    return sorted;

    if (selectedCategory !== 'All') {
      result = result.filter((p) => p.category === selectedCategory);
    }

    if (selectedLevel !== 'All') {
      result = result.filter((p) => p.level === selectedLevel);
    }

    if (selectedDuration !== 'All') {
      result = result.filter((p) => p.duration === selectedDuration);
    }

    if (sortBy === 'Rating') {
      result.sort((a, b) => (b.rating || 0) - (a.rating || 0));
    } else if (sortBy === 'Duration') {
      const getMonths = (d) => {
        const match = String(d || '').match(/\d+/);
        return match ? parseInt(match[0], 10) : 0;
      };
      result.sort((a, b) => getMonths(a.duration) - getMonths(b.duration));
    }

    return result;
  }, [
    programs,
    searchQuery,
    selectedCategory,
    selectedLevel,
    selectedDuration,
    sortBy
  ]);

  // Contact form submit
  const handleContactSubmit = (e) => {
    e.preventDefault();
    // You can collect form data from e.target here if needed
    alert('Thank you for reaching out! We will contact you soon.');
  };

  // --- Parallax effect for cards
  useEffect(() => {
    let ticking = false;
    const onScroll = () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => {
        cardImagesRef.current.forEach(img => {
          if (!img || !img.getBoundingClientRect) return;
          const rect = img.getBoundingClientRect();
          const viewportCenter = window.innerHeight / 2;
          const cardCenter = rect.top + rect.height / 2;
          const distanceFromCenter = viewportCenter - cardCenter;
          const parallax = distanceFromCenter * 0.05;
          img.style.transform = `translateY(${parallax}px)`;
        });
        ticking = false;
      });
    };

    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, [filteredPrograms]);

  // --- IntersectionObserver for fade-in animations
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            entry.target.classList.add('visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.1 }
    );

    const cards = programsRef.current?.querySelectorAll('.program-card') || [];
    cards.forEach(card => {
      card.classList.remove('visible');
      observer.observe(card);
    });

    return () => observer.disconnect();
  }, [filteredPrograms]);

  // --- Keyboard navigation for service tags
  const handleServiceTagKey = (e, index, total) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      setSelectedType(index);
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      const next = (index + 1) % total;
      e.target.parentElement.children[next]?.focus();
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      const prev = (index - 1 + total) % total;
      e.target.parentElement.children[prev]?.focus();
    }
  };

  return (
    <div className="programs-page" style={{ position: 'relative', minHeight: '100vh', isolation: 'isolate' }}>
      {/* Particles Background */}
      <div
        style={{
          position: 'fixed',
          top: 0,
          left: 0,
          width: '100%',
          height: '100%',
          zIndex: -1,
          pointerEvents: 'none',
        }}
      >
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

      {/* Content */}
      <div style={{ position: 'relative', zIndex: 1, pointerEvents: 'auto' }}>
        {/* Hero / Banner */}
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

        <div style={{ minHeight: '200vh', padding: '2rem' }}>
          {/* Search & Filters */}
          <div ref={searchBarRef} className="search-filter-bar">
            <div className="search-filter-container">
              <div
                className="search-wrapper"
                role="search"
                aria-label="Search programs"
              >
                <svg
                  className="search-icon"
                  width="20"
                  height="20"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  aria-hidden="true"
                >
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
                {searchQuery && (
                  <button
                    className="clear-search"
                    onClick={() => setSearchQuery('')}
                    aria-label="Clear search"
                    type="button"
                  >
                    ✕
                  </button>
                )}
              </div>

              {/* Desktop filters */}
              <div className="filters-desktop" aria-hidden={isFiltersOpen}>
                <select
                  value={selectedCategory}
                  onChange={(e) => setSelectedCategory(e.target.value)}
                  className="filter-select"
                  aria-label="Filter by category"
                >
                  <option value="All">All Categories</option>
                  <option value="Business">Business</option>
                  <option value="Development">Development</option>
                  <option value="Cybersecurity">Cybersecurity</option>
                  <option value="Data Science">Data Science</option>
                </select>

                <select
                  value={selectedLevel}
                  onChange={(e) => setSelectedLevel(e.target.value)}
                  className="filter-select"
                  aria-label="Filter by level"
                >
                  <option value="All">All Levels</option>
                  <option value="Beginner">Beginner</option>
                  <option value="Intermediate">Intermediate</option>
                  <option value="Advanced">Advanced</option>
                </select>

                <select
                  value={selectedDuration}
                  onChange={(e) => setSelectedDuration(e.target.value)}
                  className="filter-select"
                  aria-label="Filter by duration"
                >
                  <option value="All">All Durations</option>
                  <option value="3 months">3 months</option>
                  <option value="4 months">4 months</option>
                  <option value="5 months">5 months</option>
                  <option value="6 months">6 months</option>
                </select>

                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  className="sort-select"
                  aria-label="Sort programs"
                >
                  <option value="Featured">Featured</option>
                  <option value="Rating">Highest Rated</option>
                  <option value="Duration">Shortest Duration</option>
                </select>

                <button
                  className="clear-filters"
                  onClick={clearFilters}
                  aria-label="Clear filters"
                  type="button"
                >
                  Reset
                </button>
              </div>

              {/* Mobile filter toggle */}
              <button
                className="mobile-filter-toggle"
                onClick={() => setIsFiltersOpen((prev) => !prev)}
                aria-pressed={isFiltersOpen}
                aria-label="Toggle filters"
                type="button"
              >
                <svg
                  width="20"
                  height="20"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  aria-hidden="true"
                >
                  <polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3"></polygon>
                </svg>
                Filters
              </button>
            </div>

            {/* Mobile filters panel */}
            <div
              className={`mobile-filters-panel ${isFiltersOpen ? 'active' : ''}`}
              role={isFiltersOpen ? 'region' : undefined}
              aria-hidden={!isFiltersOpen}
            >
              <select
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                className="filter-select"
              >
                <option value="All">All Categories</option>
                <option value="Business">Business</option>
                <option value="Development">Development</option>
                <option value="Cybersecurity">Cybersecurity</option>
                <option value="Data Science">Data Science</option>
              </select>

              <select
                value={selectedLevel}
                onChange={(e) => setSelectedLevel(e.target.value)}
                className="filter-select"
              >
                <option value="All">All Levels</option>
                <option value="Beginner">Beginner</option>
                <option value="Intermediate">Intermediate</option>
                <option value="Advanced">Advanced</option>
              </select>

              <select
                value={selectedDuration}
                onChange={(e) => setSelectedDuration(e.target.value)}
                className="filter-select"
              >
                <option value="All">All Durations</option>
                <option value="3 months">3 months</option>
                <option value="4 months">4 months</option>
                <option value="5 months">5 months</option>
                <option value="6 months">6 months</option>
              </select>

              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="sort-select"
              >
                <option value="Featured">Featured</option>
                <option value="Rating">Highest Rated</option>
                <option value="Duration">Shortest Duration</option>
              </select>
            </div>
          </div>

          {/* Programs Grid */}
          <section
            ref={programsRef}
            className="programs-section"
            aria-labelledby="programs-heading"
          >
            <h2 id="programs-heading" className="visually-hidden">
              Available Programs
            </h2>
            <div className="programs-container">
              <div className="programs-grid" aria-live="polite">
                {filteredPrograms.map((program, index) => (
                  <article
                    key={program._id || program.id || index}
                    className="program-card"
                    onClick={() =>
                      program.detailsLink && navigate(program.detailsLink)
                    }
                    style={{
                      animationDelay: `${index * 0.08}s`,
                      zIndex: filteredPrograms.length - index,
                      cursor: program.detailsLink ? 'pointer' : 'default',
                    }}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' && program.detailsLink) {
                        navigate(program.detailsLink);
                      }
                    }}
                    aria-label={`View details for ${program.title}`}
                  >
                    <div className="program-card-image" aria-hidden="true">
                      <img
                        ref={(el) => {
                          if (el) {
                            cardImagesRef.current.add(el);
                          } else {
                            cardImagesRef.current.forEach((node) => {
                              if (!document.contains(node)) {
                                cardImagesRef.current.delete(node);
                              }
                            });
                          }
                        }}
                        src={program.thumbnail || '/placeholder-program-thumbnail.jpg'}
                        alt={`${program.title} thumbnail`}
                        loading="lazy"
                        onError={handleImageError}
                        className="thumbnail-img"
                      />
                    </div>

                    <div className="program-card-content">
                      <h3 className="program-card-title">{program.title}</h3>
                      <p className="program-card-summary">{program.summary}</p>

                      <div
                        className="program-rating"
                        aria-label={`Rating ${program.rating || 0} out of 5`}
                      >
                        <div className="stars">{renderStars(program.rating)}</div>
                        <span className="rating-value">
                          {program.rating ? program.rating.toFixed(1) : '0.0'}
                        </span>
                      </div>

                      <div className="program-skills" aria-hidden="true">
                        {(program.skills || []).map((skill, skillIndex) => (
                          <span key={skillIndex} className="skill-badge">
                            {skill}
                          </span>
                        ))}
                      </div>

                      <div className="program-meta">
                        <span className="program-level">{program.level}</span>
                        <span className="program-duration">
                          {program.duration}
                        </span>
                      </div>

                      <div className="card-actions">
                        <button
                          className="learn-more-btn"
                          onClick={(e) => {
                            e.stopPropagation();
                            if (program.detailsLink) {
                              navigate(program.detailsLink);
                            } else {
                              setSelectedCourse(program);
                            }
                          }}
                          aria-label={`Learn more about ${program.title}`}
                          type="button"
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
          <div className="curved-divider" aria-hidden="true">
            <svg
              viewBox="0 0 1440 100"
              preserveAspectRatio="none"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                d="M0 50 Q360 0 720 50 T1440 50 L1440 100 L0 100 Z"
                fill="#064B45"
              />
            </svg>
          </div>

          {/* Contact Section */}
          <h1 style={{ textAlign: 'center' }}>Contact us</h1>
          <section className="contact-section" aria-labelledby="contact-heading">
            <div className="contact-container">
              <div className="contact-modal">
                <div className="contact-left" aria-hidden>
                  <h2 className="contact-title">Get in touch with us</h2>

                  <ul className="contact-benefits">
                    <li>
                      <span className="checkmark">✓</span>
                      <span>We will respond within 12 hours</span>
                    </li>
                    <li>
                      <span className="checkmark">✓</span>
                      <span>Scholarship &amp; EMI options available</span>
                    </li>
                    <li>
                      <span className="checkmark">✓</span>
                      <span>1:1 mentor-guided learning support</span>
                    </li>
                  </ul>

                  <div className="contact-email">
                    <a href="mailto:admissions@eduacademy.com">
                      admissions@eduacademy.com
                    </a>
                  </div>

                  <div className="booking-prompt">
                    <p>Want to talk to an admissions counselor?</p>
                    <button type="button" className="book-call-btn">
                      Book a free call
                    </button>
                  </div>
                </div>

                <div className="contact-right">
                  <form className="contact-form" onSubmit={handleContactSubmit}>
                    <div className="form-group">
                      <label htmlFor="type">I am interested in</label>
                      <div
                        className="service-tags"
                        role="tablist"
                        aria-label="Select service type"
                      >
                        {['Course', 'Internship'].map((type, idx) => (
                          <button
                            key={idx}
                            type="button"
                            className={`service-tag ${
                              selectedType === idx ? 'active' : ''
                            }`}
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
                        {(selectedType === 0
                          ? [
                              'Full-Stack Development',
                              'UI/UX Design',
                              'Data Science',
                              'Other',
                            ]
                          : [
                              'Frontend Internship',
                              'Backend Internship',
                              'DS Internship',
                              'Other',
                            ]
                        ).map((program, idx) => (
                          <button
                            key={idx}
                            type="button"
                            className={`service-tag ${
                              selectedProgram === program ? 'active' : ''
                            }`}
                            onClick={() => {
                              setSelectedProgram(program);
                              if (program !== 'Other') setOtherProgram('');
                            }}
                            role="listitem"
                          >
                            {program}
                          </button>
                        ))}
                      </div>

                      {selectedProgram === 'Other' && (
                        <div className="form-group other-program">
                          <label
                            htmlFor="other-program-input"
                            className="visually-hidden"
                          >
                            Specify program
                          </label>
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

                      <input
                        type="hidden"
                        name="program"
                        value={
                          selectedProgram === 'Other'
                            ? otherProgram || ''
                            : selectedProgram || ''
                        }
                      />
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
                      <label htmlFor="project-details">
                        Tell us your goal*
                      </label>
                      <textarea id="project-details" rows="5" required></textarea>
                    </div>

                    <button type="submit" className="submit-btn">
                      Submit inquiry
                    </button>
                  </form>
                </div>
              </div>
            </div>
          </section>
        </div>

        {/* Course Detail Modal */}
        {selectedCourse && (
          <CourseDetail
            course={selectedCourse}
            onClose={() => setSelectedCourse(null)}
          />
        )}
      </div>
    </div>
  );
}

export default Programs;

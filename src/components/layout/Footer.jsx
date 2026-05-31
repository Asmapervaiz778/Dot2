import React from 'react';

const Footer = () => {
  const footerSections = [
    {
      title: 'Product',
      links: ['Features', 'Pricing', 'Integrations', 'Updates']
    },
    {
      title: 'Resources',
      links: ['Documentation', 'API', 'Guides', 'Support']
    },
    {
      title: 'Company',
      links: ['About', 'Careers', 'Blog', 'Contact']
    },
    
  ];

  return (
    <footer
      style={{
        position: 'relative',
        overflow: 'hidden',
        background: `
          radial-gradient(circle at top left, rgba(245, 158, 11, 0.15), transparent 20%),
          radial-gradient(circle at top right, rgba(139, 92, 246, 0.18), transparent 25%),
          radial-gradient(circle at bottom center, rgba(96, 165, 250, 0.12), transparent 25%),
          linear-gradient(
            135deg,
            #fdf2f8 0%,
            #ede9fe 35%,
            #dbeafe 70%,
            #ffffff 100%
          )
        `,
        padding: 'clamp(35px, 8vw, 90px) clamp(16px, 5vw, 40px)',
        borderTop: '1px solid rgba(255,255,255,0.4)',
        backdropFilter: 'blur(20px)'
      }}
    >
      {/* Blur Effects */}
      <div
        style={{
          position: 'absolute',
          width: '350px',
          height: '350px',
          background: '#8b5cf6',
          filter: 'blur(120px)',
          opacity: 0.12,
          top: '-120px',
          left: '-100px',
          zIndex: 0
        }}
      />

      <div
        style={{
          position: 'absolute',
          width: '300px',
          height: '300px',
          background: '#ec4899',
          filter: 'blur(120px)',
          opacity: 0.1,
          bottom: '-120px',
          right: '-100px',
          zIndex: 0
        }}
      />

      {/* Main Footer Content */}
      <div
        style={{
          maxWidth: '1300px',
          margin: '0 auto',
          position: 'relative',
          zIndex: 1
        }}
      >
        {/* Top Section */}
        <div
          className="footer-grid"
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
            gap: 'clamp(10px, 2vw, 40px)',
            marginBottom: 'clamp(40px, 8vw, 70px)'
          }}
        >
          {/* Brand Section */}
          <div>
            <h2
              style={{
                fontSize: 'clamp(24px, 5vw, 38px)',
                fontWeight: '800',
                marginBottom: '18px',
                background:
                  'linear-gradient(135deg, #8b5cf6 0%, #ec4899 50%, #3b82f6 100%)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                backgroundClip: 'text',
                letterSpacing: '-1px'
              }}
            >
              Dot Digital
            </h2>

            <p
              style={{
                color: '#6b7280',
                lineHeight: '1.8',
                fontSize: 'clamp(13px, 2vw, 15px)',
                marginBottom: '28px'
              }}
            >
              Build modern digital experiences with beautiful interfaces,
              scalable infrastructure, and premium fintech-inspired design
              systems for the next generation web applications.
            </p>

            {/* Social Icons */}
            <div
              style={{
                display: 'flex',
                gap: 'clamp(10px, 2vw, 14px)',
                flexWrap: 'wrap'
              }}
            >
              {['𝕏', 'in', '◉', '△'].map((icon, index) => (
                <div
                  key={index}
                  style={{
                    width: 'clamp(36px, 8vw, 42px)',
                    height: 'clamp(36px, 8vw, 42px)',
                    borderRadius: '14px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    background: 'rgba(255,255,255,0.7)',
                    border: '1px solid rgba(255,255,255,0.5)',
                    boxShadow: '0 8px 20px rgba(0,0,0,0.05)',
                    color: '#6b7280',
                    cursor: 'pointer',
                    transition: 'all 0.3s ease',
                    fontSize: 'clamp(14px, 2vw, 16px)'
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.transform = 'translateY(-3px)';
                    e.currentTarget.style.color = '#8b5cf6';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.transform = 'translateY(0)';
                    e.currentTarget.style.color = '#6b7280';
                  }}
                >
                  {icon}
                </div>
              ))}
            </div>
          </div>

          {/* Footer Link Sections */}
          {footerSections.map((section, index) => (
            <div key={index}>
              <h4
                style={{
                  color: '#111827',
                  fontSize: 'clamp(14px, 2vw, 16px)',
                  fontWeight: '700',
                  marginBottom: 'clamp(16px, 3vw, 24px)'
                }}
              >
                {section.title}
              </h4>

              <div
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 'clamp(5px, 2vw, 14px)'
                }}
              >
                {section.links.map((link, idx) => (
                  <a
                    key={idx}
                    href="#"
                    style={{
                      color: '#6b7280',
                      textDecoration: 'none',
                      fontSize: 'clamp(13px, 2vw, 15px)',
                      transition: 'all 0.25s ease'
                    }}
                    onMouseEnter={(e) => {
                      e.target.style.color = '#8b5cf6';
                      e.target.style.transform = 'translateX(4px)';
                    }}
                    onMouseLeave={(e) => {
                      e.target.style.color = '#6b7280';
                      e.target.style.transform = 'translateX(0)';
                    }}
                  >
                    {link}
                  </a>
                ))}
              </div>
            </div>
          ))}
        </div>

        {/* Newsletter Section */}
        <div
          className="newsletter-section"
          style={{
            padding: 'clamp(24px, 5vw, 35px)',
            borderRadius: '28px',
            background: 'rgba(255,255,255,0.65)',
            border: '1px solid rgba(255,255,255,0.5)',
            backdropFilter: 'blur(18px)',
            boxShadow: '0 12px 30px rgba(0,0,0,0.05)',
            marginBottom: 'clamp(30px, 5vw, 50px)',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: 'clamp(16px, 3vw, 20px)'
          }}
        >
          <div>
            <h3
              style={{
                fontSize: 'clamp(20px, 4vw, 28px)',
                fontWeight: '800',
                color: '#111827',
                marginBottom: '10px'
              }}
            >
              Stay updated with latest insights
            </h3>

            <p
              style={{
                color: '#6b7280',
                fontSize: 'clamp(13px, 2vw, 15px)',
                margin: 0
              }}
            >
              Get product updates, design inspiration, and development news.
            </p>
          </div>

          <div
            style={{
              display: 'flex',
              gap: 'clamp(10px, 2vw, 14px)',
              flexWrap: 'wrap',
              width: '100%'
            }}
            className="newsletter-input-group"
          >
            <input
              type="email"
              placeholder="Enter your email"
              style={{
                padding: 'clamp(12px, 2vw, 15px) clamp(14px, 3vw, 20px)',
                flex: '1 1 200px',
                borderRadius: '14px',
                border: '1px solid rgba(209,213,219,0.8)',
                outline: 'none',
                fontSize: 'clamp(13px, 2vw, 15px)',
                background: 'rgba(255,255,255,0.9)',
                minWidth: '150px'
              }}
            />

            <button
              style={{
                padding: 'clamp(12px, 2vw, 15px) clamp(20px, 3vw, 28px)',
                border: 'none',
                borderRadius: '14px',
                background:
                  'linear-gradient(90deg, #8b5cf6, #ec4899)',
                color: 'white',
                fontWeight: '700',
                fontSize: 'clamp(13px, 2vw, 15px)',
                cursor: 'pointer',
                boxShadow:
                  '0 10px 25px rgba(139,92,246,0.25)',
                transition: 'all 0.3s ease',
                whiteSpace: 'nowrap'
              }}
              onMouseEnter={(e) => {
                e.target.style.transform = 'translateY(-2px)';
              }}
              onMouseLeave={(e) => {
                e.target.style.transform = 'translateY(0)';
              }}
            >
              Subscribe
            </button>
          </div>
        </div>

        {/* Bottom Bar */}
        <div
          className="footer-bottom"
          style={{
            paddingTop: 'clamp(16px, 3vw, 25px)',
            borderTop: '1px solid rgba(209,213,219,0.5)',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: 'clamp(12px, 2vw, 14px)'
          }}
        >
          <p
            style={{
              color: '#6b7280',
              fontSize: 'clamp(12px, 2vw, 14px)',
              margin: 0
            }}
          >
            © {new Date().getFullYear()} Dot Digital Organization. All rights
            reserved.
          </p>

          <div
            style={{
              display: 'flex',
              gap: 'clamp(12px, 2vw, 18px)',
              color: '#9ca3af',
              fontSize: 'clamp(12px, 2vw, 14px)',
              flexWrap: 'wrap',
              justifyContent: 'center'
            }}
          >
            <span>Version 2.0.0</span>
            <span>•</span>
            <span>Built with React</span>
            <span>•</span>
            <span>Modern Fintech UI</span>
          </div>
        </div>
      </div>

      <style>{`
        @media (max-width: 1024px) {
          .newsletter-section {
            flex-direction: column !important;
            text-align: center !important;
          }

          .newsletter-input-group {
            width: 100% !important;
          }

          .newsletter-input-group input {
            min-width: 100% !important;
          }
        }

        @media (max-width: 640px) {
          .footer-grid {
            grid-template-columns: 1fr !important;
          }

          .footer-bottom {
            flex-direction: column !important;
            text-align: center !important;
          }
        }
      `}</style>
    </footer>
  );
};

export default Footer;
import { useState, useEffect } from 'react';
import { useGame } from '../context/GameContext';
import FocusMode from './FocusMode';
import ManagerMode from './ManagerMode';
import MemoryLane from './MemoryLane';
import LongTermGoals from './LongTermGoals';
import BrainDump from './BrainDump';
import DeletedItems from './DeletedItems';
import DailyView from './DailyView';
import CandyJarPhysics from './CandyJarPhysics';
import RitualModal from './RitualModal';
import GoogleAuth from "./GoogleAuth"
import { auth } from "../firebase"
import { signOut } from "firebase/auth"


const NotificationToast = ({ message }) => {
  if (!message) return null;

  return (
    <div style={{
      position: 'fixed',
      top: '20px',
      left: 0,
      right: 0,
      display: 'flex',
      justifyContent: 'center',
      pointerEvents: 'none',
      zIndex: 2000
    }}>
      <div style={{
        background: 'var(--accent-color)',
        color: 'white',
        padding: '12px 24px',
        borderRadius: '50px',
        boxShadow: '0 5px 20px rgba(0,0,0,0.2)',
        animation: 'float 0.5s ease-out'
      }}>
        {message}
      </div>
    </div>
  );
};


const Layout = ({ user, setUser }) => {
  const {
    mode,
    setMode,
    streak,
    showNotification,
    isZenMode,
    authRequired,
    triggerNotification,
    setAuthRequired,
    requireAuth,
    highlights,
    ritualPopup,
    setRitualPopup
  } = useGame();

  const [manualRitual, setManualRitual] = useState(null);
  const [isMobile, setIsMobile] = useState(window.innerWidth < 900);

  // Basic responsive listener
  useEffect(() => {
    const handleResize = () => setIsMobile(window.innerWidth < 900);
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // Removed local 9 PM check - moved to GameContext\n



  return (
    <div style={{
      height: isMobile ? 'auto' : '100vh',
      minHeight: isMobile ? '100vh' : 'none',
      width: '100vw',
      overflow: isMobile ? 'visible' : 'hidden',
      display: 'flex',
      flexDirection: 'column',
      background: 'var(--bg-primary)',
      position: 'relative'
    }}>
      {/* Cute Decorations - Filling Empty Space */}
      <div style={{
        position: 'fixed',
        top: 0, left: 0, width: '100%', height: '100%',
        pointerEvents: 'none',
        zIndex: 0,
        opacity: 0.3, // Increased from 0.15
        backgroundSize: '100px 100px',
        backgroundImage: `radial-gradient(circle, var(--accent-color) 2px, transparent 2px), radial-gradient(circle, var(--text-primary) 2px, transparent 2px)`,
        backgroundPosition: '0 0, 50px 50px'
      }}></div>
      <div style={{
        position: 'fixed',
        bottom: '10%', left: '5%',
        fontSize: isMobile ? '2rem' : '4rem', opacity: 0.8, zIndex: 0, transform: 'rotate(-10deg)', filter: 'grayscale(0)',
        pointerEvents: 'none'
      }}>🌿</div>
      <div style={{
        position: 'fixed',
        top: isMobile ? '80px' : '15%', right: '10%',
        fontSize: isMobile ? '1.5rem' : '3rem', opacity: 0.8, zIndex: 0, transform: 'rotate(20deg)',
        pointerEvents: 'none'
      }}>✨</div>
      <div style={{
        position: 'fixed',
        bottom: '5%', right: '35%',
        fontSize: isMobile ? '1.5rem' : '3rem', opacity: 0.6, zIndex: 0,
        pointerEvents: 'none'
      }}>☁️</div>
      <NotificationToast message={showNotification} />

      {/* Header */}
      <header style={{
        padding: isMobile ? '10px 20px' : '15px 40px',
        display: 'flex',
        flexWrap: 'wrap',
        justifyContent: 'space-between',
        alignItems: 'center',
        zIndex: 100,
        background: 'rgba(255, 255, 255, 0.4)',
        backdropFilter: 'blur(15px)',
        borderBottom: '1px solid rgba(255,255,255,0.2)',
        flexShrink: 0,
        minHeight: '70px',
        height: 'auto',
        boxSizing: 'border-box',
        gap: '10px'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: isMobile ? '10px' : '20px' }}>
          <h1 style={{ fontSize: isMobile ? '1.2rem' : '1.5rem', fontWeight: '800', color: 'var(--text-primary)', margin: 0 }}>Focus Flow</h1>

          <div style={{
            display: 'flex', alignItems: 'center', gap: '5px',
            background: 'rgba(249, 110, 91, 0.1)', padding: isMobile ? '3px 8px' : '5px 12px', borderRadius: '20px',
            border: '1px solid rgba(249, 110, 91, 0.3)',
            color: 'var(--accent-color)', fontWeight: 'bold',
            fontSize: isMobile ? '0.8rem' : '1rem'
          }}>
            🔥 {streak}
          </div>

          <button
            onClick={() => {
              if (!requireAuth()) return
              setManualRitual('planning')
            }}
            style={{
              fontSize: isMobile ? '0.8rem' : '0.9rem', padding: isMobile ? '4px 10px' : '5px 12px',
              background: 'var(--text-primary)', color: 'var(--bg-primary)',
              borderRadius: '20px', fontWeight: 'bold', border: 'none', cursor: 'pointer'
            }}
          >
            🌙 {isMobile ? '' : 'Unwind'}
          </button>
        </div>

        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: isMobile ? '8px' : '15px',
          width: isMobile ? '100%' : 'auto',
          justifyContent: isMobile ? 'center' : 'flex-end',
          paddingBottom: isMobile ? '5px' : '0'
        }}>

          {/* Mode Switch Buttons */}
          <div style={{
            display: 'flex',
            gap: isMobile ? '5px' : '10px',
            background: 'var(--bg-secondary)',
            padding: '4px',
            borderRadius: '25px',
            overflowX: isMobile ? 'auto' : 'visible',
            maxWidth: '100%',
            scrollbarWidth: 'none'
          }}>
            {['FOCUS', 'MANAGER', 'GOALS', 'BRAIN_DUMP', 'DELETED', 'MEMORIES'].map(m => (
              <button
                key={m}
                onClick={() => setMode(m)}
                style={{
                  padding: isMobile ? '8px 12px' : '8px 20px',
                  borderRadius: '20px',
                  background: mode === m ? 'var(--text-primary)' : 'transparent',
                  color: mode === m ? 'white' : 'var(--text-primary)',
                  fontWeight: 'bold',
                  border: 'none',
                  cursor: 'pointer',
                  transition: 'all 0.2s ease',
                  fontSize: isMobile ? '0.7rem' : '0.9rem',
                  whiteSpace: 'nowrap'
                }}
              >
                {m === 'FOCUS' ? 'Today' :
                  m === 'BRAIN_DUMP' ? 'Notes' :
                    m === 'DELETED' ? 'Deleted' :
                      m === 'MEMORIES' ? 'Memories' :
                        m.charAt(0) + m.slice(1).toLowerCase()}
              </button>
            ))}
          </div>

          {/* Auth Button */}
          {!user ? (
            <GoogleAuth
              onAuth={setUser}
              style={{
                padding: isMobile ? '6px 15px' : '8px 20px',
                borderRadius: '20px',
                background: 'var(--bg-secondary)',
                color: 'var(--text-primary)',
                fontWeight: 'bold',
                border: '1px solid rgba(0,0,0,0.05)',
                cursor: 'pointer',
                transition: 'all 0.2s ease',
                fontSize: isMobile ? '0.75rem' : '0.9rem'
              }}
            />
          ) : (
            <button
              onClick={() => {
                signOut(auth)
                setUser(null)
              }}
              style={{
                padding: isMobile ? '6px 12px' : '8px 16px',
                borderRadius: '20px',
                background: 'var(--hard-color)',
                color: '#fff',
                fontWeight: 'bold',
                border: 'none',
                cursor: 'pointer',
                fontSize: isMobile ? '0.75rem' : '0.9rem'
              }}
            >
              Logout
            </button>
          )}
        </div>
      </header>

      {/* Strict Split Layout */}
      <div style={{
        display: 'flex',
        flex: 1,
        overflow: 'hidden',
        flexDirection: isMobile ? 'column' : 'row'
      }}>
        {/* 2/3 Content Area */}
        <main style={{
          flex: isZenMode ? '1' : '7', // Full width if Zen
          maxWidth: isMobile ? '100%' : (isZenMode ? '100%' : '70%'),
          height: isMobile ? 'auto' : '100%',
          overflowY: mode === 'MANAGER' ? (isMobile ? 'visible' : 'hidden') : (isMobile ? 'visible' : 'auto'), // Disable internal scroll on mobile
          padding: isMobile ? '15px' : '20px',
          boxSizing: 'border-box',
          position: 'relative',
          zIndex: 5
        }}>
          <div style={{ maxWidth: '1000px', margin: '0 auto', height: '100%', display: 'flex', flexDirection: 'column' }}>
            {mode === 'FOCUS' ? <FocusMode /> :
              mode === 'MANAGER' ? <ManagerMode /> :
                mode === 'GOALS' ? <LongTermGoals /> :
                  mode === 'BRAIN_DUMP' ? <BrainDump /> :
                    mode === 'DELETED' ? <DeletedItems /> :
                      mode === 'DAILY' ? <DailyView /> :
                        <MemoryLane />}
          </div>
        </main>

        {/* 1/3 Jar Area */}
        {!isZenMode && (
          <aside style={{
            flex: isMobile ? 'none' : '3', // 30%
            minWidth: isMobile ? '100%' : '30%',
            height: isMobile ? '450px' : '100%',
            position: 'relative',
            borderLeft: isMobile ? 'none' : '1px solid rgba(0,0,0,0.05)',
            paddingTop: isMobile ? '40px' : '0',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            background: 'transparent',
            zIndex: 20
          }}>
            {isMobile && (
              <div style={{
                position: 'absolute',
                top: '0',
                left: '20px',
                right: '20px',
                height: '1px',
                background: 'rgba(0,0,0,0.08)'
              }} />
            )}
            {/* Jar Container centered in this aside */}
            <div style={{
              width: '100%',
              height: '100%',
              position: 'relative',
              pointerEvents: 'none' // Let clicks pass through empty space if needed
            }}>
              <CandyJarPhysics />
            </div>
          </aside>
        )}
      </div>

      <RitualModal
        manualOpen={ritualPopup || manualRitual}
        onManualClose={() => {
          setManualRitual(null)
          setRitualPopup(null)
        }}
      />

      {authRequired && (
        <div style={{
          position: 'fixed',
          inset: 0,
          background: 'rgba(0,0,0,0.4)',
          zIndex: 3000,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center'
        }}>
          <div style={{
            background: '#fff',
            padding: '28px 26px',
            borderRadius: '22px',
            width: '320px',
            boxSizing: 'border-box',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: '14px'
          }}>

            <h3 style={{
              margin: 0,
              fontSize: '1.2rem',
              fontWeight: '700'
            }}>
              Login required
            </h3>

            <p style={{
              margin: 0,
              fontSize: '0.9rem',
              opacity: 0.7,
              textAlign: 'center'
            }}>
              Please login to save and continue
            </p>


            <div style={{ width: '100%', marginTop: '6px' }}>
              <GoogleAuth
                onAuth={(u) => {
                  setUser(u)
                  setAuthRequired(false)
                }}
                style={{
                  width: '100%',
                  padding: '10px 0',
                  borderRadius: '18px',
                  fontWeight: '600'
                }}
              />
            </div>


            <div
              onClick={() => setAuthRequired(false)}
              style={{
                marginTop: '4px',
                fontSize: '0.85rem',
                opacity: 0.6,
                cursor: 'pointer'
              }}
            >
              Cancel
            </div>

          </div>
        </div>
      )}



    </div>
  );
};

export default Layout; 
import React, { useState } from 'react';
import { ViewState } from './types';
import { StudentLogin, RegistrationForm, RegistrationSuccess } from './views/StudentViews';
import { AdminLogin, AdminDashboard } from './views/AdminViews';
import { Button } from './components/UI';
import { User, ShieldCheck } from 'lucide-react';

// Image imports (place here)
import logoDataSorcerers from './assets/data_sorcerers_logo.png.png';
import autoImg from './assets/auto.png';


const App = () => {
  const [view, setView] = useState<ViewState>('LANDING');
  const [showSuccess, setShowSuccess] = useState(false);
  const [lastTeamCode, setLastTeamCode] = useState<string | null>(null);

  const handleStudentSuccess = (teamCode?: string) => {
    if (teamCode) setLastTeamCode(teamCode);
    setShowSuccess(true);
  };

  const resetFlow = () => {
    setShowSuccess(false);
    setLastTeamCode(null);
    setView('LANDING');
  };

  const renderView = () => {
    if (showSuccess) {
      return <RegistrationSuccess onHome={resetFlow} teamCode={lastTeamCode} />;
    }
    switch (view) {
      case 'LANDING':
        return (
          <div className="min-h-screen flex items-center justify-center p-4 bg-gradient-to-br from-indigo-50 via-white to-purple-50">
            <div className="max-w-5xl w-full grid grid-cols-1 md:grid-cols-2 gap-10 shadow-2xl rounded-3xl overflow-hidden bg-white">
              {/* Left: Sankara logo above EventReg Pro and actions */}
              <div className="space-y-8 flex flex-col justify-center p-10" style={{ position: 'relative' }}>
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', marginBottom: 24, width: '100%' }}>
                    <img 
                      src={autoImg} 
                      alt="Auto" 
                      style={{ maxWidth: 520, width: '140%', minWidth: 320, height: 'auto', display: 'block', boxSizing: 'border-box', objectFit: 'contain', marginBottom: '-32px' }} 
                    />
                    <img 
                      src={logoDataSorcerers} 
                      alt="Data Sorcerers Logo" 
                      style={{ maxWidth: 260, width: '70%', minWidth: 140, height: '100%', display: 'block', boxSizing: 'border-box', objectFit: 'contain' }} 
                    />
                </div>
                <div style={{ position: 'relative', zIndex: 1 }}>
                  <h1 className="text-6xl font-extrabold text-indigo-900 tracking-tight">
                    <span className="text-primary">EventReg</span> Pro
                  </h1>
                  <div style={{ position: 'relative', width: '100%' }}>
                    <div style={{ position: 'absolute', left: '50%', top: '50%', transform: 'translate(-50%, -50%)', zIndex: 0, opacity: 0.12, pointerEvents: 'none', width: '80%', maxWidth: 400 }}>
                      <img src={logoDataSorcerers} alt="Data Sorcerers Background" style={{ width: '100%', height: 'auto' }} />
                    </div>
                    <p className="text-xl text-gray-700 leading-relaxed" style={{ position: 'relative', zIndex: 1 }}>
                      Welcome to the event in sankara college of science and commerce <br/>
                      <span className="text-indigo-600 font-semibold">Register now</span> for Datathon BY Computer Science with Data Analytics!
                    </p>
                  </div>
                </div>
                <div className="flex gap-6 mt-6" style={{ zIndex: 1, position: 'relative' }}>
                  <Button onClick={() => setView('STUDENT_LOGIN')} className="px-10 py-4 text-xl shadow-lg" icon={User}>
                    Student Registration
                  </Button>
                  <Button onClick={() => setView('ADMIN_LOGIN')} variant="secondary" className="px-10 py-4 text-xl shadow-lg" icon={ShieldCheck}>
                    Admin Portal
                  </Button>
                </div>
              </div>
              {/* Right: (removed Data Sorcerers logo) */}
              <div className="hidden md:flex items-center justify-center bg-gradient-to-tr from-indigo-500 to-purple-500">
                <div className="relative w-full h-full flex flex-col items-center justify-center p-10">
                  <ShieldCheck size={100} className="mx-auto mb-6 text-white opacity-90 drop-shadow-lg" />
                  <h3 className="text-3xl font-bold text-white mb-2">Secure & Fast</h3>
                  <p className="text-lg text-indigo-100 text-center">AI-powered insights for organizers.<br/>Seamless experience for participants.</p>
                </div>
              </div>
            </div>
          </div>
        );
      case 'STUDENT_LOGIN':
        return (
          <div style={{ position: 'relative', minHeight: '100vh', width: '100%' }}>
            <div style={{
              position: 'absolute',
              top: 0,
              left: 0,
              width: '100%',
              height: '130%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              pointerEvents: 'none',
              zIndex: 0,
              opacity: 0.15
            }}>
              <img src={logoDataSorcerers} alt="Data Sorcerers Background" style={{ width: '400px', maxWidth: '80%', height: 'auto', margin: '0 auto', display: 'block' }} />
            </div>
            <div style={{ position: 'relative', zIndex: 1 }}>
              <StudentLogin onNext={() => setView('STUDENT_REGISTER')} onBack={() => setView('LANDING')} />
            </div>
          </div>
        );
      case 'STUDENT_REGISTER':
        return (
          <div style={{ position: 'relative', minHeight: '100vh', width: '100%' }}>
            <div style={{
              position: 'absolute',
              top: 0,
              left: 0,
              width: '100%',
              height: '100%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              pointerEvents: 'none',
              zIndex: 0,
              opacity: 0.15
            }}>
              <img src={logoDataSorcerers} alt="Data Sorcerers Background" style={{ width: '400px', maxWidth: '80%', height: 'auto', margin: '0 auto', display: 'block' }} />
            </div>
            <div style={{ position: 'relative', zIndex: 1 }}>
              <RegistrationForm onBack={() => setView('STUDENT_LOGIN')} onSuccess={handleStudentSuccess} />
            </div>
          </div>
        );
      case 'ADMIN_LOGIN':
        return (
          <div style={{ position: 'relative', minHeight: '100vh', width: '100%' }}>
            <div style={{
              position: 'absolute',
              top: 0,
              left: 0,
              width: '100%',
              height: '100%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              pointerEvents: 'none',
              zIndex: 0,
              opacity: 0.15
            }}>
              <img src={logoDataSorcerers} alt="Data Sorcerers Background" style={{ width: '400px', maxWidth: '80%', height: 'auto', margin: '0 auto', display: 'block' }} />
            </div>
            <div style={{ position: 'relative', zIndex: 1 }}>
              <AdminLogin onLogin={() => setView('ADMIN_DASHBOARD')} onBack={() => setView('LANDING')} />
            </div>
          </div>
        );
      case 'ADMIN_DASHBOARD':
        return (
          <div style={{ position: 'relative', minHeight: '100vh', width: '100%' }}>
            <div style={{
              position: 'absolute',
              top: 0,
              left: 0,
              width: '100%',
              height: '100%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              pointerEvents: 'none',
              zIndex: 0,
              opacity: 0.15
            }}>
              <img src={logoDataSorcerers} alt="Data Sorcerers Background" style={{ width: '400px', maxWidth: '80%', height: 'auto', margin: '0 auto', display: 'block' }} />
            </div>
            <div style={{ position: 'relative', zIndex: 1 }}>
              <AdminDashboard onLogout={() => setView('LANDING')} />
            </div>
          </div>
        );
      default:
        return <div>Unknown State</div>;
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-purple-50 text-gray-900 font-sans">
      <div className="container mx-auto px-4 py-8">
        {renderView()}
      </div>
    </div>
  );
};

export default App;
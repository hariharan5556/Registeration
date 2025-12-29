import React, { useState } from 'react';
import { ArrowRight, User, School, Trophy, CheckCircle, Image as ImageIcon, Users, Phone, Mail, CreditCard, DollarSign } from 'lucide-react';
import { Button, Input, Card, FileUpload } from '../components/UI';
import { resizeImage } from '../services/storage';
import { saveRegistration, getRegistrations } from '../services/storage.supabase';

interface StudentViewsProps {
  onBack: () => void;
  onSuccess: () => void;
}

export const StudentLogin = ({ onNext, onBack }: { onNext: () => void, onBack: () => void }) => {

  const [email, setEmail] = useState('');
  const [emailError, setEmailError] = useState('');

  const validateEmail = (value: string) => {
    // Simple email regex
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) {
      setEmailError('Email is required');
      return;
    }
    if (!validateEmail(email)) {
      setEmailError('Please enter a valid email address');
      return;
    }
    setEmailError('');
    onNext();
  };

  return (
    <div className="max-w-md mx-auto">
      <div className="mb-4 flex items-center justify-between">
        <button onClick={onBack} className="text-sm text-gray-500 hover:text-gray-800 flex items-center">
          ← Back
        </button>
      </div>
      <div className="text-center mb-8">
        <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-indigo-100 text-primary mb-4">
          <User size={32} />
        </div>
        <h2 className="text-2xl font-bold text-gray-900">Student Login</h2>
        <p className="text-gray-600 mt-2">Enter the Team Lead's email to verify eligibility and proceed to registration.</p>
      </div>
      <Card className="p-6 md:p-8">
        <form onSubmit={handleSubmit} className="space-y-6">
          <Input 
            label="Email Address" 
            type="email" 
            placeholder="student@college.edu" 
            value={email}
            onChange={(e) => {
              setEmail(e.target.value);
              if (emailError) setEmailError('');
            }}
            required
            icon={User}
            error={emailError}
          />
          <Button type="submit" className="w-full" icon={ArrowRight}>
            Continue to Registration
          </Button>
        </form>
      </Card>
    </div>
  );
};

export const RegistrationForm = ({ onBack, onSuccess }: { onBack: () => void, onSuccess: (teamCode?: string) => void }) => {
  const [formData, setFormData] = useState({
    teamName: '',
    teamCode: '',
    collegeName: '',
    participatingIn: 'Hackathon',
    p1Name: '',
    p1Phone: '',
    p1Email: '',
    p2Name: '',
    p2Phone: '',
    p2Email: '',
    paymentReference: ''
  });

  // Set team code on mount and after each registration
  React.useEffect(() => {
    (async () => {
      const registrations = await getRegistrations();
      const nextNumber = registrations.length + 1;
      const teamCode = `DTS${String(nextNumber).padStart(3, '0')}`;
      setFormData(prev => ({ ...prev, teamCode }));
    })();
  }, []);

  const [image, setImage] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');

  const handleImageChange = async (file: File | null) => {
    setImage(file);
    if (file) {
      try {
        // Use smaller size for faster processing
        const resized = await resizeImage(file, 400);
        setPreview(resized);
      } catch (err) {
        setError('Failed to process image');
      }
    } else {
      setPreview(null);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setError('');

    try {
      if (!image) throw new Error("Please upload the payment screenshot.");
      if (!preview) throw new Error("Image processing failed.");
      if (!formData.paymentReference) throw new Error("Please enter the UPI Transaction ID.");

      // UPI ID must end with allowed extensions
      const allowedExtensions = [
        '@ybl', '@axl', '@paytm', '@sbi', '@upi', '@okicici', '@okhdfcbank', '@oksbi', '@axis'
      ];
      const ref = formData.paymentReference.trim();
      const validUpi = allowedExtensions.some(ext => ref.toLowerCase().endsWith(ext));
      if (!validUpi) {
        throw new Error("UPI Transaction ID must end with one of: " + allowedExtensions.join(', '));
      }

      // Prepare registration data
      const registrationData: any = {
        collegeName: formData.collegeName,
        participatingIn: formData.participatingIn,
        participant1: {
          name: formData.p1Name,
          phone: formData.p1Phone,
          email: formData.p1Email,
        },
        participant2: {
          name: formData.p2Name,
          phone: formData.p2Phone,
          email: formData.p2Email,
        },
        imageUrl: preview,
        paymentReference: formData.paymentReference,
      };


      // Save to Supabase
      const reg = await saveRegistration(registrationData);
      setIsSubmitting(false);
      onSuccess(reg.teamCode);

    } catch (err: any) {
      setError(err.message || 'An error occurred');
      setIsSubmitting(false);
    }
  };

  const handleChange = (field: string, value: string) => {
    // Force uppercase for name fields
    if (field === 'p1Name' || field === 'p2Name' || field === 'teamName') {
      value = value.toUpperCase();
    }
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  return (
    <div className="max-w-4xl mx-auto">
      <div className="mb-6 flex items-center justify-between">
         <button onClick={onBack} className="text-sm text-gray-500 hover:text-gray-800 flex items-center">
            ← Back to Login
         </button>
         <h2 className="text-2xl font-bold text-gray-900">Team Registration</h2>
      </div>

      <Card className="p-6 md:p-8">
        <form onSubmit={handleSubmit} className="space-y-8">
          
          {/* Team Info Section */}
          <div className="space-y-6">
            <h3 className="text-lg font-semibold text-gray-900 flex items-center gap-2 pb-2 border-b">
              <Users className="text-primary" size={20} /> Team Details
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Input 
                label="Team Code" 
                placeholder="DTS001" 
                value={formData.teamCode}
                readOnly
                required
                icon={Users}
                className="col-span-1 md:col-span-2 bg-gray-100 cursor-not-allowed"
              />
              <Input 
                label="College Name" 
                placeholder="Institute of Technology" 
                value={formData.collegeName}
                onChange={e => handleChange('collegeName', e.target.value)}
                required
                icon={School}
              />
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Participating In</label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-gray-600">
                    <Trophy size={18} />
                  </div>
                  <select 
                    className="w-full pl-10 pr-3 py-2.5 border border-black rounded-lg focus:ring-2 focus:ring-primary focus:border-primary bg-cyan-50"
                    value={formData.participatingIn}
                    onChange={e => handleChange('participatingIn', e.target.value)}
                    aria-label="Participating In"
                  >
                    <option value="Datathon">Datathon</option>
                  </select>
                </div>
              </div>
            </div>
          </div>

          {/* Participants Section */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div>
              <h3 className="text-lg font-semibold text-gray-900 flex items-center gap-2 pb-2 border-b">
                <User className="text-primary" size={20} /> Participant 1
              </h3>
              <Input 
                label="Name"
                placeholder="Full Name"
                value={formData.p1Name}
                onChange={e => handleChange('p1Name', e.target.value)}
                required
                icon={User}
              />
              <Input 
                label="Phone Number" 
                placeholder="9876543210" 
                value={formData.p1Phone}
                onChange={e => {
                  const value = e.target.value.replace(/\D/g, '').slice(0, 10);
                  handleChange('p1Phone', value);
                }}
                required
                icon={Phone}
                type="tel"
                maxLength={10}
                pattern="[0-9]{10}"
                inputMode="numeric"
              />
              <Input 
                label="Email ID" 
                placeholder="email@example.com" 
                value={formData.p1Email}
                onChange={e => handleChange('p1Email', e.target.value)}
                required
                icon={Mail}
                type="email"
              />
            </div>
            <div>
              <h3 className="text-lg font-semibold text-gray-900 flex items-center gap-2 pb-2 border-b">
                <User className="text-primary" size={20} /> Participant 2
              </h3>
              <Input 
                label="Name"
                placeholder="Full Name"
                value={formData.p2Name}
                onChange={e => handleChange('p2Name', e.target.value)}
                required
                icon={User}
              />
              <Input 
                label="Phone Number" 
                placeholder="9876543210" 
                value={formData.p2Phone}
                onChange={e => {
                  const value = e.target.value.replace(/\D/g, '').slice(0, 10);
                  handleChange('p2Phone', value);
                }}
                required
                icon={Phone}
                type="tel"
                maxLength={10}
                pattern="[0-9]{10}"
                inputMode="numeric"
              />
              <Input 
                label="Email ID" 
                placeholder="email@example.com" 
                value={formData.p2Email}
                onChange={e => handleChange('p2Email', e.target.value)}
                required
                icon={Mail}
                type="email"
              />
            </div>
          </div>

          {/* Payment Section */}
          <div className="space-y-8 pt-6 border-t border-gray-200">
             <h3 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
              <CreditCard className="text-primary" size={20} /> Payment Details
            </h3>
            
            <div className="flex flex-col lg:flex-row gap-10 items-start justify-center">
              
              {/* Custom SHADOW Payment Card */}
              <div className="flex-shrink-0 w-full lg:w-auto flex justify-center">
                 <div className="bg-[#F3F5F9] p-8 rounded-2xl shadow-sm border border-gray-200 flex flex-col items-center w-[320px]">
                    
                    {/* Header */}
                    <div className="flex items-center gap-3 mb-6">
                        <div className="w-12 h-12 rounded-full overflow-hidden border-2 border-white shadow-sm bg-gray-200">
                             {/* Avatar Simulation */}
                             <img src="https://api.dicebear.com/7.x/avataaars/svg?seed=Shadow" alt="Shadow Avatar" className="w-full h-full" />
                        </div>
                        <span className="text-2xl font-bold text-gray-800 tracking-wide">SHADOW</span>
                    </div>

                    {/* QR Code Container */}
                    <div className="bg-white p-4 rounded-xl shadow-sm mb-6 relative">
                         {/* Generating real QR for the UPI ID */}
                         <img 
                            src="https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=upi://pay?pa=hariharan2452006@okhdfcbank&pn=SHADOW" 
                            alt="Payment QR" 
                            className="w-48 h-48"
                         />
                         {/* Center Logo Overlay Simulation */}
                         <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                            <div className="bg-white p-1.5 rounded-full shadow-md">
                               <div className="w-6 h-6 rounded-full bg-blue-500 flex items-center justify-center">
                                  <span className="text-[10px] font-bold text-white">G</span>
                               </div>
                            </div>
                         </div>
                    </div>

                    {/* Footer Info */}
                    <div className="text-center space-y-1 w-full break-words">
                        <p className="font-semibold text-gray-900 text-sm">UPI ID: hariharan2452006@okhdfcbank</p>
                        <p className="text-xs text-gray-500 pt-1">Scan to pay with any UPI app</p>
                    </div>

                 </div>
              </div>

              {/* Payment Actions */}
              <div className="flex-grow w-full space-y-6">
                
                <div className="bg-blue-50 border border-blue-100 rounded-lg p-4">
                  <p className="text-sm text-blue-800">
                    <strong>Step 1:</strong> Scan the QR code to pay the registration fee.<br/>
                    <strong>Step 2:</strong> Enter the transaction ID below.<br/>
                    <strong>Step 3:</strong> Upload the payment screenshot.
                  </p>
                </div>

                <Input 
                  label="Enter UPI Transaction ID / Ref No" 
                  placeholder="e.g. 405912345678@okhdfcbank" 
                  value={formData.paymentReference}
                  onChange={e => handleChange('paymentReference', e.target.value)}
                  required
                  icon={DollarSign}
                  pattern={".*(@ybl|@axl|@paytm|@sbi|@upi|@okicici|@okhdfcbank|@oksbi|@axis)$"}
                  title="UPI Transaction ID must end with @ybl, @axl, @paytm, @sbi, @upi, @okicici, @okhdfcbank, @oksbi, or @axis"
                />

                <FileUpload 
                  label="Upload Payment Screenshot"
                  onChange={handleImageChange}
                  previewUrl={preview}
                  error={!image && isSubmitting ? "Payment screenshot is required" : undefined}
                />
              </div>
            </div>
          </div>

          {error && <div className="p-3 bg-red-50 text-red-700 rounded-lg text-sm border border-red-100">{error}</div>}

          <div className="pt-4">
            <Button type="submit" className="w-full text-lg py-3" isLoading={isSubmitting}>
              Submit Team Registration
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
};

export const RegistrationSuccess = ({ onHome, teamCode }: { onHome: () => void, teamCode?: string }) => {
  React.useEffect(() => {
    if (teamCode) {
      setTimeout(() => {
        alert(`Remember your team code: ${teamCode}\nYou will need this for future reference!`);
      }, 500);
    }
  }, [teamCode]);
  return (
    <div className="max-w-md mx-auto text-center py-12">
      <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
        <CheckCircle className="text-green-600" size={40} />
      </div>
      <h2 className="text-3xl font-bold text-gray-900 mb-2">Registration Successful!</h2>
      {teamCode && (
        <div className="mb-6">
          <div className="text-lg font-semibold text-indigo-700">Your team code is:</div>
          <div className="text-2xl font-mono font-bold text-indigo-900 bg-indigo-50 rounded-lg px-4 py-2 mt-2 inline-block tracking-widest shadow">
            {teamCode}
          </div>
          <div className="mt-2 text-sm text-gray-500">Please remember your team code for future reference.</div>
        </div>
      )}
      <p className="text-gray-600 mb-8">
        Your team details have been submitted. The admin team will verify your payment and details shortly.
      </p>
      <Button onClick={onHome} variant="secondary">
        Return to Home
      </Button>
    </div>
  );
};
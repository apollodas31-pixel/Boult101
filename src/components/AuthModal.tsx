import React, { useState } from 'react';
import { motion, Variants } from 'framer-motion';
import { FiX, FiMail, FiLock, FiUser, FiGithub, FiLinkedin } from 'react-icons/fi';
import { FaGoogle } from 'react-icons/fa';
import { authService, userProfileService } from '../lib/supabase/service';
import { useSupabase } from '../lib/supabase';
import { supabase } from '../lib/supabase/client';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  type: 'signin' | 'signup';
  onSuccess: () => void;
  onSwitchMode: () => void;
}

const AuthModal: React.FC<AuthModalProps> = ({ isOpen, onClose, type, onSuccess, onSwitchMode }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [loading, setLoading] = useState(false);
  const [forgotPassword, setForgotPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  const { isConfigured } = useSupabase();
  
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    
    try {
      if (!isConfigured) {
        throw new Error('Supabase is not properly configured');
      }
      
      let result;
      
      if (type === 'signin') {
        // Sign in with email and password
        result = await authService.signIn(email, password);
      } else {
        // Sign up with email and password
        result = await authService.signUp(email, password, name);
      }
      
      if (result.error) {
        throw result.error;
      }
      
      // Success!
      onSuccess();
    } catch (err: any) {
      setError(err.message || 'An error occurred during authentication');
      console.error('Authentication error:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleSocialLogin = async (provider: 'google' | 'github') => {
    setLoading(true);
    setError(null);
    
    try {
      if (!isConfigured) {
        throw new Error('Supabase is not properly configured');
      }
      
      // Using Supabase OAuth
      const { data, error } = await supabase.auth.signInWithOAuth({
        provider,
        options: {
          redirectTo: `${window.location.origin}/auth/callback`
        }
      });
      
      if (error) {
        throw error;
      }
      
      // For OAuth, we don't call onSuccess here because the page will redirect
      // The success callback would happen after the OAuth flow completes
    } catch (err: any) {
      setError(err.message || `Failed to sign in with ${provider}`);
      console.error('Social login error:', err);
      setLoading(false);
    }
  };

  const handleForgotPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    
    try {
      if (!isConfigured) {
        throw new Error('Supabase is not properly configured');
      }
      
      if (!email) {
        throw new Error('Please enter your email address');
      }
      
      const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: `${window.location.origin}/reset-password`,
      });
      
      if (error) {
        throw error;
      }
      
      alert(`Password reset instructions sent to ${email}`);
      setForgotPassword(false);
    } catch (err: any) {
      setError(err.message || 'Failed to send password reset email');
      console.error('Password reset error:', err);
    } finally {
      setLoading(false);
    }
  };
  
  const modalVariants: Variants = {
    hidden: { opacity: 0, y: 50, scale: 0.95 },
    visible: { 
      opacity: 1, 
      y: 0, 
      scale: 1, 
      transition: { 
        type: "spring",
        stiffness: 300,
        damping: 30,
        duration: 0.3 
      } 
    },
    exit: { 
      opacity: 0, 
      y: 20, 
      scale: 0.95,
      transition: { duration: 0.2 } 
    }
  };
  
  const overlayVariants: Variants = {
    hidden: { opacity: 0 },
    visible: { opacity: 1, transition: { duration: 0.2 } },
    exit: { opacity: 0, transition: { duration: 0.2 } }
  };
  
  // Don't render anything if the modal is not open
  if (!isOpen) return null;
  
  return (
    <motion.div 
      className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50 backdrop-blur-sm"
      onClick={onClose}
      variants={overlayVariants}
      initial="hidden"
      animate="visible"
      exit="exit"
    >
      <motion.div 
        className="relative w-full max-w-md bg-white rounded-xl shadow-2xl overflow-hidden"
        onClick={e => e.stopPropagation()}
        variants={modalVariants}
        initial="hidden"
        animate="visible"
        exit="exit"
      >
        {/* Close button */}
        <button 
          className="absolute top-4 right-4 p-1 rounded-full hover:bg-gray-100 transition-colors"
          onClick={onClose}
        >
          <FiX className="w-5 h-5 text-gray-500" />
        </button>

        <div className="p-8">
          {/* Header */}
          <div className="text-center mb-6">
            <h2 className="text-2xl font-bold text-gray-800">
              {forgotPassword 
                ? 'Reset Password' 
                : type === 'signin' 
                  ? 'Welcome Back' 
                  : 'Create Your Account'}
            </h2>
            <p className="text-gray-600 mt-1">
              {forgotPassword 
                ? 'Enter your email to receive a reset link' 
                : type === 'signin' 
                  ? 'Sign in to continue to VeoResume' 
                  : 'Start building your professional resume'}
            </p>
          </div>

          {/* Error message */}
          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-6">
              {error}
            </div>
          )}

          {/* Main Form */}
          {!forgotPassword ? (
            <>
              {/* Social Logins */}
              <div className="grid grid-cols-2 gap-3 mb-6">
                <button 
                  className="flex justify-center items-center py-2.5 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
                  onClick={() => handleSocialLogin('google')}
                  disabled={loading}
                >
                  <FaGoogle className="text-red-500 mr-2" />
                  <span>Google</span>
                </button>
                <button 
                  className="flex justify-center items-center py-2.5 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
                  onClick={() => handleSocialLogin('github')}
                  disabled={loading}
                >
                  <FiGithub className="text-gray-800 mr-2" />
                  <span>GitHub</span>
                </button>
              </div>

              <div className="flex items-center gap-2 mb-6">
                <div className="h-px flex-1 bg-gray-200"></div>
                <p className="text-sm text-gray-500">or continue with email</p>
                <div className="h-px flex-1 bg-gray-200"></div>
              </div>

              <form onSubmit={handleSubmit} className="space-y-4">
                {type === 'signup' && (
                  <div className="space-y-1">
                    <label htmlFor="name" className="block text-sm font-medium text-gray-700">Full Name</label>
                    <div className="flex overflow-hidden rounded-lg">
                      <div className="flex items-center justify-center bg-white w-12 h-12 border border-gray-300 border-r-0 rounded-l-lg">
                        <FiUser className="w-5 h-5 text-gray-400" />
                      </div>
                      <input 
                        id="name"
                        type="text" 
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        required
                        placeholder="John Doe"
                        className="w-full py-3 px-3 border border-gray-300 rounded-r-lg bg-gray-50 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 text-base"
                      />
                    </div>
                  </div>
                )}
                
                <div className="space-y-1">
                  <label htmlFor="email" className="block text-sm font-medium text-gray-700">Email Address</label>
                  <div className="flex overflow-hidden rounded-lg">
                    <div className="flex items-center justify-center bg-white w-12 h-12 border border-gray-300 border-r-0 rounded-l-lg">
                      <FiMail className="w-5 h-5 text-gray-400" />
                    </div>
                    <input 
                      id="email"
                      type="email" 
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      required
                      placeholder="your@email.com"
                      className="w-full py-3 px-3 border border-gray-300 rounded-r-lg bg-gray-50 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 text-base"
                    />
                  </div>
                </div>
                
                <div className="space-y-1">
                  <div className="flex justify-between">
                    <label htmlFor="password" className="block text-sm font-medium text-gray-700">Password</label>
                    {type === 'signin' && (
                      <button 
                        type="button" 
                        className="text-sm text-indigo-600 hover:text-indigo-800"
                        onClick={() => setForgotPassword(true)}
                      >
                        Forgot password?
                      </button>
                    )}
                  </div>
                  <div className="flex overflow-hidden rounded-lg">
                    <div className="flex items-center justify-center bg-white w-12 h-12 border border-gray-300 border-r-0 rounded-l-lg">
                      <FiLock className="w-5 h-5 text-gray-400" />
                    </div>
                    <input 
                      id="password"
                      type="password" 
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      required
                      placeholder={type === 'signin' ? "Enter your password" : "Create a strong password"}
                      className="w-full py-3 px-3 border border-gray-300 rounded-r-lg bg-gray-50 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 text-base"
                    />
                  </div>
                </div>
                
                {type === 'signin' && (
                  <div className="flex items-center">
                    <input
                      id="remember-me"
                      name="remember-me"
                      type="checkbox"
                      checked={rememberMe}
                      onChange={() => setRememberMe(!rememberMe)}
                      className="h-4 w-4 text-indigo-600 focus:ring-indigo-500 border-gray-300 rounded"
                    />
                    <label htmlFor="remember-me" className="ml-2 block text-sm text-gray-700">
                      Remember me
                    </label>
                  </div>
                )}
                
                <button 
                  type="submit" 
                  className="w-full py-2.5 px-4 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 text-white font-medium rounded-lg transition-all shadow-md hover:shadow-lg disabled:opacity-70 disabled:cursor-not-allowed"
                  disabled={loading}
                >
                  {loading ? (
                    <div className="flex items-center justify-center">
                      <svg className="animate-spin h-5 w-5 text-white mr-2" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                      </svg>
                      <span>Processing...</span>
                    </div>
                  ) : (
                    type === 'signin' ? 'Sign in' : 'Create account'
                  )}
                </button>
              </form>
              
              <p className="text-center text-sm mt-6 text-gray-600">
                {type === 'signin' 
                  ? "Don't have an account? " 
                  : "Already have an account? "}
                <button 
                  type="button"
                  className="text-indigo-600 hover:text-indigo-800 font-medium"
                  onClick={onSwitchMode}
                >
                  {type === 'signin' ? 'Sign up' : 'Sign in'}
                </button>
              </p>
            </>
          ) : (
            <form onSubmit={handleForgotPassword} className="space-y-4">
              <div className="space-y-1">
                <label htmlFor="reset-email" className="block text-sm font-medium text-gray-700">Email Address</label>
                <div className="flex overflow-hidden rounded-lg">
                  <div className="flex items-center justify-center bg-white w-12 h-12 border border-gray-300 border-r-0 rounded-l-lg">
                    <FiMail className="w-5 h-5 text-gray-400" />
                  </div>
                  <input 
                    id="reset-email"
                    type="email" 
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    placeholder="your@email.com"
                    className="w-full py-3 px-3 border border-gray-300 rounded-r-lg bg-gray-50 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 text-base"
                  />
                </div>
              </div>
              
              <button 
                type="submit" 
                className="w-full py-2.5 px-4 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 text-white font-medium rounded-lg transition-all shadow-md hover:shadow-lg disabled:opacity-70 disabled:cursor-not-allowed"
                disabled={loading}
              >
                {loading ? (
                  <div className="flex items-center justify-center">
                    <svg className="animate-spin h-5 w-5 text-white mr-2" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    <span>Sending...</span>
                  </div>
                ) : (
                  'Send reset instructions'
                )}
              </button>
              
              <button 
                type="button"
                className="w-full text-center text-sm mt-4 text-gray-600 hover:text-gray-800"
                onClick={() => setForgotPassword(false)}
              >
                Back to sign in
              </button>
            </form>
          )}
          
          {/* Terms and Privacy */}
          <div className="mt-6 text-center text-xs text-gray-500">
            By continuing, you agree to VeoResume's{' '}
            <a href="#" className="text-indigo-600 hover:text-indigo-800">Terms of Service</a>
            {' '}and{' '}
            <a href="#" className="text-indigo-600 hover:text-indigo-800">Privacy Policy</a>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
};

export default AuthModal;

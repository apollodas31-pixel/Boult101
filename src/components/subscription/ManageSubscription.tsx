import React, { useState } from 'react';
import { FiCheck, FiX, FiAlertCircle, FiCreditCard, FiArrowRight } from 'react-icons/fi';

// Mock subscription data - in a real app, this would come from your backend
interface SubscriptionPlan {
  id: string;
  name: string;
  price: number;
  interval: 'monthly' | 'yearly';
  features: string[];
  popular?: boolean;
}

interface UserSubscription {
  planId: string;
  status: 'active' | 'canceled' | 'past_due' | 'trialing';
  currentPeriodEnd: string; // ISO date string
  cancelAtPeriodEnd: boolean;
}

interface ManageSubscriptionProps {
  onClose?: () => void;
}

const plans: SubscriptionPlan[] = [
  {
    id: 'free',
    name: 'Free',
    price: 0,
    interval: 'monthly',
    features: [
      'Create 1 resume',
      'Basic templates',
      'Download as PDF',
      'Limited AI suggestions',
    ],
  },
  {
    id: 'pro-monthly',
    name: 'Pro',
    price: 9.99,
    interval: 'monthly',
    features: [
      'Create unlimited resumes',
      'All premium templates',
      'Advanced AI suggestions',
      'Cover letter generator',
      'Interview preparation',
      'Priority support',
    ],
    popular: true,
  },
  {
    id: 'pro-yearly',
    name: 'Pro (Yearly)',
    price: 89.99,
    interval: 'yearly',
    features: [
      'All Pro features',
      'Save 25% vs monthly',
      'Create unlimited resumes',
      'All premium templates',
      'Advanced AI suggestions',
      'Cover letter generator',
      'Interview preparation',
      'Priority support',
    ],
  },
];

// Mock user subscription - in a real app, this would come from your backend
const mockUserSubscription: UserSubscription = {
  planId: 'free', // Change this to test different states
  status: 'active',
  currentPeriodEnd: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(), // 30 days from now
  cancelAtPeriodEnd: false,
};

const ManageSubscription: React.FC<ManageSubscriptionProps> = ({ onClose }) => {
  const [userSubscription, setUserSubscription] = useState<UserSubscription>(mockUserSubscription);
  const [showCancelConfirm, setShowCancelConfirm] = useState(false);
  const [processingPayment, setProcessingPayment] = useState(false);
  const [processingCancel, setProcessingCancel] = useState(false);
  
  // Get the current plan details
  const currentPlan = plans.find(plan => plan.id === userSubscription.planId) || plans[0];
  const isPaidPlan = currentPlan.price > 0;
  
  // Calculate days remaining until renewal
  const daysRemaining = userSubscription.currentPeriodEnd 
    ? Math.ceil((new Date(userSubscription.currentPeriodEnd).getTime() - Date.now()) / (1000 * 60 * 60 * 24))
    : 0;
  
  // Format date for display
  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
  };
  
  // Handle close button click
  const handleClose = () => {
    if (onClose) {
      onClose();
    }
  };
  
  // Handle plan upgrade/change
  const handleChangePlan = (planId: string) => {
    // In a real app, this would redirect to a payment page or open a payment modal
    setProcessingPayment(true);
    
    // Simulate API call
    setTimeout(() => {
      setUserSubscription({
        ...userSubscription,
        planId,
        status: 'active',
        currentPeriodEnd: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
        cancelAtPeriodEnd: false,
      });
      setProcessingPayment(false);
    }, 1500);
  };
  
  // Handle subscription cancellation
  const handleCancelSubscription = () => {
    setProcessingCancel(true);
    
    // Simulate API call
    setTimeout(() => {
      setUserSubscription({
        ...userSubscription,
        cancelAtPeriodEnd: true,
      });
      setProcessingCancel(false);
      setShowCancelConfirm(false);
    }, 1500);
  };
  
  // Handle resuming a canceled subscription
  const handleResumeSubscription = () => {
    setProcessingCancel(true);
    
    // Simulate API call
    setTimeout(() => {
      setUserSubscription({
        ...userSubscription,
        cancelAtPeriodEnd: false,
      });
      setProcessingCancel(false);
    }, 1500);
  };
  
  return (
    <div className="bg-white rounded-2xl shadow-lg p-6 max-w-5xl mx-auto relative">
      {/* Close Button */}
      <button 
        onClick={handleClose}
        className="absolute top-4 right-4 w-8 h-8 flex items-center justify-center rounded-full bg-red-500 text-white hover:bg-red-600 transition-colors focus:outline-none focus:ring-2 focus:ring-red-400"
        aria-label="Close subscription management"
      >
        <FiX className="w-5 h-5" />
      </button>
      
      <h1 className="text-2xl font-bold text-gray-800 mb-6">Manage Subscription</h1>
      
      {/* Current Plan Summary */}
      <div className="bg-gray-50 rounded-xl p-5 mb-8 border border-gray-200">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between">
          <div>
            <h2 className="text-lg font-semibold text-gray-800">
              Your Current Plan: <span className="text-blue-600">{currentPlan.name}</span>
            </h2>
            
            <div className="mt-2">
              {isPaidPlan ? (
                <>
                  <p className="text-gray-600">
                    {userSubscription.cancelAtPeriodEnd 
                      ? <span className="text-orange-500 font-medium">Your subscription will end on {formatDate(userSubscription.currentPeriodEnd)}</span>
                      : `Your subscription will renew on ${formatDate(userSubscription.currentPeriodEnd)}`
                    }
                  </p>
                  <p className="text-sm text-gray-500 mt-1">
                    {userSubscription.cancelAtPeriodEnd 
                      ? "You'll lose access to premium features after this date."
                      : `${daysRemaining} days remaining in your current billing period.`
                    }
                  </p>
                </>
              ) : (
                <p className="text-gray-600">
                  You're currently on the Free plan with limited features.
                </p>
              )}
            </div>
          </div>
          
          {isPaidPlan && (
            <div className="mt-4 md:mt-0">
              {userSubscription.cancelAtPeriodEnd ? (
                <button
                  onClick={handleResumeSubscription}
                  disabled={processingCancel}
                  className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors disabled:opacity-50"
                >
                  {processingCancel ? 'Processing...' : 'Resume Subscription'}
                </button>
              ) : (
                <button
                  onClick={() => setShowCancelConfirm(true)}
                  className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors"
                >
                  Cancel Subscription
                </button>
              )}
            </div>
          )}
        </div>
      </div>
      
      {/* Cancel Confirmation Modal */}
      {showCancelConfirm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-6 max-w-md w-full mx-4">
            <div className="flex items-center justify-center mb-4 text-red-500">
              <FiAlertCircle className="w-12 h-12" />
            </div>
            <h3 className="text-xl font-bold text-center mb-2">Cancel Subscription?</h3>
            <p className="text-gray-600 text-center mb-6">
              You'll continue to have access to Pro features until {formatDate(userSubscription.currentPeriodEnd)}, but your subscription will not renew after that date.
            </p>
            <div className="flex justify-center space-x-4">
              <button
                onClick={() => setShowCancelConfirm(false)}
                className="px-5 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors"
              >
                Keep Subscription
              </button>
              <button
                onClick={handleCancelSubscription}
                disabled={processingCancel}
                className="px-5 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors disabled:opacity-50"
              >
                {processingCancel ? 'Processing...' : 'Confirm Cancellation'}
              </button>
            </div>
          </div>
        </div>
      )}
      
      {/* Available Plans */}
      <h2 className="text-xl font-semibold text-gray-800 mb-4">Available Plans</h2>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        {plans.map((plan) => (
          <div 
            key={plan.id}
            className={`border rounded-xl overflow-hidden ${
              plan.popular 
                ? 'border-blue-500 shadow-md' 
                : 'border-gray-200'
            }`}
          >
            {plan.popular && (
              <div className="bg-blue-500 text-white text-center py-1 text-sm font-medium">
                Most Popular
              </div>
            )}
            
            <div className="p-5">
              <h3 className="text-lg font-semibold text-gray-800">{plan.name}</h3>
              
              <div className="mt-2 mb-4">
                <span className="text-2xl font-bold">${plan.price}</span>
                {plan.price > 0 && (
                  <span className="text-gray-500 text-sm">/{plan.interval}</span>
                )}
              </div>
              
              <ul className="space-y-2 mb-6">
                {plan.features.map((feature, index) => (
                  <li key={index} className="flex items-start">
                    <FiCheck className="w-5 h-5 text-green-500 mr-2 flex-shrink-0 mt-0.5" />
                    <span className="text-gray-600 text-sm">{feature}</span>
                  </li>
                ))}
              </ul>
              
              <button
                onClick={() => handleChangePlan(plan.id)}
                disabled={processingPayment || plan.id === userSubscription.planId}
                className={`w-full py-2 rounded-lg transition-colors ${
                  plan.id === userSubscription.planId
                    ? 'bg-gray-100 text-gray-500 cursor-default'
                    : plan.popular
                      ? 'bg-blue-600 text-white hover:bg-blue-700'
                      : 'bg-gray-800 text-white hover:bg-gray-900'
                } disabled:opacity-50`}
              >
                {processingPayment 
                  ? 'Processing...' 
                  : plan.id === userSubscription.planId 
                    ? 'Current Plan' 
                    : `${currentPlan.price > 0 ? 'Switch to' : 'Upgrade to'} ${plan.name}`}
              </button>
            </div>
          </div>
        ))}
      </div>
      
      {/* Payment Methods Section */}
      <div className="border-t border-gray-200 pt-6">
        <h2 className="text-xl font-semibold text-gray-800 mb-4">Payment Methods</h2>
        <div className="bg-gray-50 rounded-lg p-5 border border-gray-200 flex items-center justify-between">
          <div className="flex items-center">
            <div className="w-12 h-8 bg-blue-600 rounded-md flex items-center justify-center text-white mr-4">
              <FiCreditCard className="w-5 h-5" />
            </div>
            <div>
              <p className="font-medium text-gray-800">•••• •••• •••• 4242</p>
              <p className="text-sm text-gray-500">Expires 12/2025</p>
            </div>
          </div>
          <button className="text-blue-600 hover:text-blue-800 text-sm font-medium flex items-center">
            Manage <FiArrowRight className="ml-1" />
          </button>
        </div>
      </div>
      
      {/* Billing History */}
      <div className="border-t border-gray-200 pt-6 mt-6">
        <h2 className="text-xl font-semibold text-gray-800 mb-4">Billing History</h2>
        {isPaidPlan ? (
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Date
                </th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Amount
                </th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Status
                </th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Receipt
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              <tr>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                  {formatDate(new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString())}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                  ${currentPlan.price}
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-green-100 text-green-800">
                    Paid
                  </span>
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-blue-600 hover:text-blue-800">
                  <a href="#">Download</a>
                </td>
              </tr>
            </tbody>
          </table>
        ) : (
          <p className="text-gray-500 italic">No billing history available for free plan.</p>
        )}
      </div>
    </div>
  );
};

export default ManageSubscription; 
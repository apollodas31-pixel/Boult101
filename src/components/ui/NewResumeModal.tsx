import React from 'react';

interface NewResumeModalProps {
  onClose: () => void;
  onCreateFresh: () => void;
  onDuplicate: () => void;
}

const NewResumeModal: React.FC<NewResumeModalProps> = ({ onClose, onCreateFresh, onDuplicate }) => {
  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg shadow-xl p-8 max-w-sm w-full">
        <h2 className="text-2xl font-bold mb-4 text-center">Create New Resume</h2>
        <p className="text-gray-600 mb-6 text-center">Choose how you'd like to start.</p>
        <div className="space-y-4">
          <button
            onClick={onCreateFresh}
            className="w-full bg-blue-600 text-white font-semibold py-3 px-4 rounded-lg hover:bg-blue-700 transition-colors"
          >
            Create a Fresh Resume
          </button>
          <button
            onClick={onDuplicate}
            className="w-full bg-gray-200 text-gray-800 font-semibold py-3 px-4 rounded-lg hover:bg-gray-300 transition-colors"
          >
            Duplicate from Existing
          </button>
        </div>
        <button
          onClick={onClose}
          className="w-full text-center mt-6 text-gray-500 hover:text-gray-700"
        >
          Cancel
        </button>
      </div>
    </div>
  );
};

export default NewResumeModal; 
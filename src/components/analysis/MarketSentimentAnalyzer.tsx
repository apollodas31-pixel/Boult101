import React, { useState, useEffect } from 'react';
import { FiTrendingUp, FiTrendingDown, FiLoader, FiRefreshCw } from 'react-icons/fi';
import geminiService from '../../services/geminiService';

interface CompanyTrend {
  name: string;
  status: 'hiring' | 'layoff';
  details: string;
}

interface MarketSentiment {
  summary: string;
  trends: CompanyTrend[];
  lastUpdated: string;
}

const MarketSentimentAnalyzer: React.FC = () => {
  const [marketData, setMarketData] = useState<MarketSentiment | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchMarketSentiment = async () => {
    setIsLoading(true);
    setError(null);

    try {
      // Check if we have cached data less than 24 hours old
      const cachedData = localStorage.getItem('marketSentimentData');
      const cachedTimestamp = localStorage.getItem('marketSentimentTimestamp');
      
      if (cachedData && cachedTimestamp) {
        const parsedData = JSON.parse(cachedData);
        const timestamp = parseInt(cachedTimestamp, 10);
        const now = Date.now();
        const hoursSinceUpdate = (now - timestamp) / (1000 * 60 * 60);
        
        // If data is less than 24 hours old, use cached data
        if (hoursSinceUpdate < 24) {
          setMarketData(parsedData);
          setIsLoading(false);
          return;
        }
      }

      const prompt = `
        Act as an expert market analyst with access to the latest tech industry hiring trends.
        Provide a concise analysis of the current job market, focusing on which major tech companies are actively hiring and which ones are conducting layoffs or hiring freezes.
        
        Return ONLY a valid JSON object with the following structure:
        {
          "summary": "A brief 2-3 sentence overview of the current tech job market trends",
          "trends": [
            {
              "name": "Company Name",
              "status": "hiring" or "layoff",
              "details": "Brief 1 sentence explanation with specific details about their hiring or layoff situation"
            }
          ]
        }
        
        Constraints:
        - Include exactly 6 companies in the trends array
        - Ensure the data is factually accurate based on real, recent market information
        - Include 3-4 companies that are actively hiring and 2-3 that are conducting layoffs
        - For companies that are hiring, focus on those with the most open positions
        - For companies with layoffs, focus on those with significant recent workforce reductions
        - Do not include any fictional or made-up information
      `;

      const result = await geminiService.generateText(prompt);
      const parsedResult = JSON.parse(result.replace(/```json/g, '').replace(/```/g, ''));
      
      const sentimentData: MarketSentiment = {
        ...parsedResult,
        lastUpdated: new Date().toISOString()
      };
      
      setMarketData(sentimentData);
      
      // Cache the data
      localStorage.setItem('marketSentimentData', JSON.stringify(sentimentData));
      localStorage.setItem('marketSentimentTimestamp', Date.now().toString());
      
    } catch (err) {
      console.error("Error fetching market sentiment data:", err);
      setError("Failed to analyze market trends. Please try again later.");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchMarketSentiment();
  }, []);

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return `${date.toLocaleDateString()} at ${date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`;
  };

  return (
    <div className="bg-white rounded-lg shadow-md overflow-hidden border border-gray-200 w-full">
      <div className="bg-gradient-to-r from-blue-50 to-indigo-50 p-3 border-b border-gray-200">
        <h3 className="text-md font-semibold text-gray-800 flex items-center">
          <FiTrendingUp className="mr-2 text-blue-600" />
          Market Sentiment Analyzer
        </h3>
      </div>
      
      <div className="p-3">
        {isLoading ? (
          <div className="flex items-center justify-center py-4">
            <FiLoader className="w-5 h-5 text-blue-500 animate-spin mr-2" />
            <p className="text-gray-500 text-sm">Analyzing market trends...</p>
          </div>
        ) : error ? (
          <div className="text-center py-3">
            <p className="text-red-500 text-sm mb-2">{error}</p>
            <button 
              onClick={fetchMarketSentiment}
              className="px-3 py-1 bg-blue-600 text-white text-xs rounded-lg hover:bg-blue-700 transition flex items-center justify-center mx-auto"
            >
              <FiRefreshCw className="mr-1" /> Try Again
            </button>
          </div>
        ) : marketData ? (
          <div>
            <div className="mb-3 p-2 bg-gray-50 rounded-lg">
              <p className="text-gray-700 text-xs">{marketData.summary}</p>
              <p className="text-xs text-gray-500 mt-1">Last updated: {formatDate(marketData.lastUpdated)}</p>
            </div>
            
            <div className="grid grid-cols-2 gap-3">
              <div>
                <h4 className="font-medium text-green-700 flex items-center mb-1 text-xs">
                  <FiTrendingUp className="mr-1" /> Companies Hiring
                </h4>
                <div className="space-y-1 max-h-24 overflow-y-auto">
                  {marketData.trends
                    .filter(company => company.status === 'hiring')
                    .map((company, index) => (
                      <div key={index} className="p-1 bg-green-50 border border-green-100 rounded-md">
                        <p className="font-medium text-gray-800 text-xs">{company.name}</p>
                        <p className="text-gray-600 text-xs leading-tight">{company.details}</p>
                      </div>
                    ))
                  }
                </div>
              </div>
              
              <div>
                <h4 className="font-medium text-red-700 flex items-center mb-1 text-xs">
                  <FiTrendingDown className="mr-1" /> Recent Layoffs
                </h4>
                <div className="space-y-1 max-h-24 overflow-y-auto">
                  {marketData.trends
                    .filter(company => company.status === 'layoff')
                    .map((company, index) => (
                      <div key={index} className="p-1 bg-red-50 border border-red-100 rounded-md">
                        <p className="font-medium text-gray-800 text-xs">{company.name}</p>
                        <p className="text-gray-600 text-xs leading-tight">{company.details}</p>
                      </div>
                    ))
                  }
                </div>
              </div>
            </div>
            
            <button 
              onClick={fetchMarketSentiment}
              className="mt-2 px-2 py-1 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition text-xs flex items-center justify-center mx-auto"
            >
              <FiRefreshCw className="mr-1 h-3 w-3" /> Refresh
            </button>
          </div>
        ) : null}
      </div>
    </div>
  );
};

export default MarketSentimentAnalyzer; 
import React, { useState, useEffect } from 'react';
import ImpactMeter from './components/ImpactMeter';
import { Tab, TabContainer } from './components/TabContainer';
import styles from './App.module.css';

interface AssessmentResult {
  mentally: { impact: number; description: string };
  physically: { impact: number; description: string };
  emotionally: { impact: number; description: string };
  overall: { impact: number; status: string };
}

function App() {
  const [searchQuery, setSearchQuery] = useState('');
  const [submittedQuery, setSubmittedQuery] = useState(''); // New state for submitted query
  const [assessmentResults, setAssessmentResults] = useState<AssessmentResult | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchAssessment = async () => {
      if (!submittedQuery.trim()) { // Use submittedQuery to trigger API call
        setAssessmentResults(null);
        return;
      }

      setIsLoading(true);
      setError(null);

      try {
        const response = await fetch('http://localhost:3000/assess', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ searchQuery: submittedQuery }), // Send submittedQuery
        });

        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }

        const data: AssessmentResult = await response.json();
        setAssessmentResults(data);
      } catch (e: any) {
        setError('Failed to fetch assessment: ' + e.message);
        console.error('Error fetching assessment:', e);
      } finally {
        setIsLoading(false);
      }
    };

    fetchAssessment(); // Call API immediately on submittedQuery change

  }, [submittedQuery]); // Dependency is now submittedQuery

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault(); // Prevent default form submission behavior
    setSubmittedQuery(searchQuery); // Update submittedQuery to trigger API call
  };

  return (
    <div className={styles.appContainer}>
      <h1 className={styles.dashboardTitle}>Risk Assessment</h1>
      <form onSubmit={handleSearchSubmit} className={styles.searchForm}> {/* Form for submission */}
        <input
          type="text"
          placeholder="Enter your query for assessment..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className={styles.searchBar}
        />
        <button type="submit" className={styles.submitButton}>Assess</button>
      </form>
      <p className={styles.disclaimerText}>By using this tool you agree to help us collect more information to help improve the experience.</p>

      {isLoading && <p>Loading assessment...</p>}
      {error && <p style={{ color: 'red' }}>Error: {error}</p>}

      {!isLoading && !error && assessmentResults && (
        <TabContainer>
          <Tab label="Mentally">
            <ImpactMeter
              title="Mentally"
              impact={assessmentResults.mentally.impact}
              description={assessmentResults.mentally.description}
              color="#3B82F6"
            />
          </Tab>
          <Tab label="Physically">
            <ImpactMeter
              title="Physically"
              impact={assessmentResults.physically.impact}
              description={assessmentResults.physically.description}
              color="#10B981"
            />
          </Tab>
          <Tab label="Emotionally">
            <ImpactMeter
              title="Emotionally"
              impact={assessmentResults.emotionally.impact}
              description={assessmentResults.emotionally.description}
              color="#8B5CF6"
            />
          </Tab>
        </TabContainer>
      )}

      {!isLoading && !error && !assessmentResults && !submittedQuery.trim() && (
        <p>Enter your query above to begin the assessment.</p>
      )}
       {!isLoading && !error && !assessmentResults && submittedQuery.trim() && (
        <p>No assessment results available for "{submittedQuery}".</p>
      )}
    </div>
  )
}

export default App


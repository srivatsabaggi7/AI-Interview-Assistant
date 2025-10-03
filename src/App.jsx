import React, { useEffect, useState } from 'react';
import { Provider, useSelector, useDispatch } from 'react-redux';

import { store } from './redux/store';
import { Tabs, Typography, Layout } from 'antd';
import ResumeUpload from './components/ResumeUpload';
import FieldCollection from './components/FieldCollection';
import InterviewChat from './components/InterviewChat';
import InterviewerDashboard from './components/InterviewerDashboard';
import WelcomeBackModal from './components/WelcomeBackModal';
import { setCurrentStep, resetInterview } from './redux/features/interviewSlice';

const { Header, Content } = Layout;

const AppContent = () => {
  const dispatch = useDispatch();
  const currentStep = useSelector(state => state.interview.currentStep);
  const extractedData = useSelector(state => state.interview.extractedData);
  const resumeData = useSelector(state => state.interview.resumeData);
  const [activeTab, setActiveTab] = useState('1');
  const [showWelcomeBackModal, setShowWelcomeBackModal] = useState(false);
  const [isNewSession, setIsNewSession] = useState(true);

  // Only reset interview state on initial mount
  useEffect(() => {
    const lastSessionTime = localStorage.getItem('lastSessionTime');
    const currentTime = new Date().getTime();
    const interviewCompleted = currentStep === 'completed';

    // Only run on initial mount
    if (!lastSessionTime || currentTime - parseInt(lastSessionTime) > 600000 || !interviewCompleted) {
      dispatch(resetInterview());
      setIsNewSession(true);
      setShowWelcomeBackModal(false);
    }
    localStorage.setItem('lastSessionTime', currentTime.toString());
  }, []);

  const handleTabChange = (key) => {
    setActiveTab(key);
  };

  const handleCloseModal = () => {
    setShowWelcomeBackModal(false);
  };

  return (
    <Layout style={{ minHeight: '100vh', background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)' }}>
      <Layout.Header style={{ background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', padding: '0 40px', boxShadow: '0 2px 8px rgba(0, 0, 0, 0.15)', borderBottom: '1px solid rgba(255, 255, 255, 0.1)' }}>
        <Typography.Title level={3} style={{ color: 'white', margin: '0', textAlign: 'center', width: '100%', textShadow: '0 2px 4px rgba(0, 0, 0, 0.1)' }}>
          Interview Assistant
        </Typography.Title>
      </Layout.Header>
      <Layout.Content style={{ padding: '32px', background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)' }}>
        <div style={{ maxWidth: '1200px', margin: '0 auto', width: '100%' }}>
          <Tabs
            activeKey={activeTab}
            onChange={handleTabChange}
            type="card"
            className="purple-theme-tabs"
            items={[
              {
                key: '1',
                label: 'Interviewee',
                children: (
                  <>
                    {currentStep === 'upload' && <ResumeUpload />}
                    {currentStep === 'collect-fields' && <FieldCollection />}
                    {currentStep === 'interview' && <InterviewChat />}
                  </>
                ),
              },
              {
                key: '2',
                label: 'Interviewer',
                children: <InterviewerDashboard />,
              },
            ]}
          />
        </div>
      </Layout.Content>
      
      {/* Welcome Back Modal */}
      {showWelcomeBackModal && (
        <WelcomeBackModal onClose={handleCloseModal} />
      )}
    </Layout>
  );
};


function App() {
  return (
    <Provider store={store}>
      <AppContent />
    </Provider>
  );
}

export default App;

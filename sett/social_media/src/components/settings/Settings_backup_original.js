import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQuery, useMutation } from '@apollo/client';
import { GET_SAVED_POSTS, GET_SAVED_VIDEOS, GET_ARCHIVED_POSTS, GET_USER_STORIES, TOGGLE_ACCOUNT_PRIVACY, GET_ME } from '../../graphql/mutations';
import { GetTokenFromCookie } from '../getToken/GetToken';
import SavedPostModal from '../share/SavedPostModal';
import SocialPost from '../socialPost/SocialPost';
import { 
  BookmarkIcon, 
  ArchiveBoxIcon, 
  ChartBarIcon, 
  LockClosedIcon, 
  NoSymbolIcon,
  BellIcon,
  ShieldCheckIcon,
  QuestionMarkCircleIcon,
  InformationCircleIcon,
  ChevronRightIcon,
  ArrowLeftIcon,
  UserIcon,
  EyeIcon,
  EyeSlashIcon,
  HeartIcon,
  ChatBubbleLeftIcon,
  ShareIcon,
  ClockIcon,
  DevicePhoneMobileIcon,
  GlobeAltIcon,
  ExclamationTriangleIcon,
  DocumentTextIcon,
  EnvelopeIcon,
  VideoCameraIcon,
  MegaphoneIcon,
  ShoppingBagIcon,
  UserPlusIcon,
  ChevronLeftIcon,
  ChevronRightIcon as ChevronRightIconOutline,
  XMarkIcon,
  TrashIcon
} from '@heroicons/react/24/outline';

const Settings = ({ onBack }) => {
  const [activeSection, setActiveSection] = useState(null);
  const user = GetTokenFromCookie();
  const [savedTab, setSavedTab] = useState('all');
  const [selectedPost, setSelectedPost] = useState(null);
  const [selectedSavedPost, setSelectedSavedPost] = useState(null);
  const [selectedArchivedPost, setSelectedArchivedPost] = useState(null);
  const [showPostModal, setShowPostModal] = useState(false);
  const [showArchivedPostModal, setShowArchivedPostModal] = useState(false);
  const [currentPostIndex, setCurrentPostIndex] = useState(0);
  const [currentPostsList, setCurrentPostsList] = useState([]);
  const [isPrivateAccount, setIsPrivateAccount] = useState(() => {
    const saved = localStorage.getItem('isPrivateAccount');
    return saved ? JSON.parse(saved) : false;
  });
  
  const [hideStoryName, setHideStoryName] = useState(() => {
    const saved = localStorage.getItem('hideStoryName');
    return saved ? JSON.parse(saved) : false;
  });
  
  const [hiddenFromUsers, setHiddenFromUsers] = useState(() => {
    const saved = localStorage.getItem('hiddenFromUsers');
    return saved ? JSON.parse(saved) : [];
  });
  
  const [searchUsername, setSearchUsername] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  
  const [showLikesActivity, setShowLikesActivity] = useState(false);
  const [showCommentsActivity, setShowCommentsActivity] = useState(false);
  const [likedPosts, setLikedPosts] = useState([]);
  const [userComments, setUserComments] = useState([]);
  
  const [selectedLikedPost, setSelectedLikedPost] = useState(null);
  const [showLikedPostViewer, setShowLikedPostViewer] = useState(false);
  const [showReelViewer, setShowReelViewer] = useState(false);
  
  const [selectedCommentDetail, setSelectedCommentDetail] = useState(null);
  const [showCommentDetailModal, setShowCommentDetailModal] = useState(false);

  const [localArchivedPosts, setLocalArchivedPosts] = useState([]);
  const [archivedPostsLoading, setArchivedPostsLoading] = useState(false);
  
  const [archivedStories, setArchivedStories] = useState([]);
  const [showStoryArchive, setShowStoryArchive] = useState(false);
  const [selectedStory, setSelectedStory] = useState(null);
  const [showStoryViewer, setShowStoryViewer] = useState(false);
  const [brokenImageStories, setBrokenImageStories] = useState(new Set());
  const [isCleaningStories, setIsCleaningStories] = useState(false);

  // Time Management States
  const [sessionStartTime, setSessionStartTime] = useState(null);
  const [totalTimeToday, setTotalTimeToday] = useState(0);
  const [weeklyUsage, setWeeklyUsage] = useState(() => {
    // Load from localStorage or set default
    const saved = localStorage.getItem('weeklyTimeUsage');
    if (saved) {
      return JSON.parse(saved);
    }
    return {
      Monday: 0,
      Tuesday: 0,
      Wednesday: 0,
      Thursday: 0,
      Friday: 0,
      Saturday: 0,
      Sunday: 0
    };
  });
  const [dailyAverage, setDailyAverage] = useState(0);

  const navigate = useNavigate();

  // Time tracking functions
  const formatTime = (minutes) => {
    if (minutes === 0) return '0m';
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    if (hours > 0) {
      return `${hours}h ${mins}m`;
    }
    return `${mins}m`;
  };

  const formatTimeWithSeconds = (totalSeconds) => {
    if (totalSeconds < 60) {
      return `${totalSeconds}s`;
    }
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = totalSeconds % 60;
    if (minutes < 60) {
      return `${minutes}m ${seconds}s`;
    }
    const hours = Math.floor(minutes / 60);
    const remainingMinutes = minutes % 60;
    return `${hours}h ${remainingMinutes}m`;
  };

  const getTodayKey = () => {
    return new Date().toDateString();
  };

  const getCurrentDayName = () => {
    const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    return days[new Date().getDay()];
  };

  // Check if it's a new day and reset if needed
  const checkAndResetNewDay = useCallback(() => {
    const todayKey = getTodayKey();
    const lastTrackedDay = localStorage.getItem('lastTrackedDay');
    
    if (lastTrackedDay && lastTrackedDay !== todayKey) {
      // It's a new day, reset today's counter
      setTotalTimeToday(0);
      localStorage.setItem(`timeUsage_${todayKey}`, '0');
      localStorage.setItem('lastTrackedDay', todayKey);
      console.log('ðŸŒ… New day detected, resetting today\'s counter');
      return true;
    } else if (!lastTrackedDay) {
      // First time tracking
      localStorage.setItem('lastTrackedDay', todayKey);
    }
    
    return false;
  }, []);

  // Load saved time data on component mount
  useEffect(() => {
    const loadTimeData = () => {
      try {
        // Check if it's a new day first
        const isNewDay = checkAndResetNewDay();
        
        if (!isNewDay) {
          // Load today's usage if not a new day
          const todayKey = getTodayKey();
          const currentDayName = getCurrentDayName();
          const savedTodayTime = localStorage.getItem(`timeUsage_${todayKey}`);
          
          if (savedTodayTime) {
            const todayMinutes = parseInt(savedTodayTime);
            setTotalTimeToday(todayMinutes);
            
            // Sync today's time with weekly usage
            setWeeklyUsage(prev => {
              const updated = {
                ...prev,
                [currentDayName]: todayMinutes
              };
              localStorage.setItem('weeklyTimeUsage', JSON.stringify(updated));
              return updated;
            });
          }
        }

        // Start session tracking
        setSessionStartTime(Date.now());
        console.log('â° Time tracking session started');
        console.log(`ðŸ“Š Today's usage loaded: ${isNewDay ? 0 : localStorage.getItem(`timeUsage_${getTodayKey()}`) || 0} minutes`);
      } catch (error) {
        console.error('âŒ Error loading time data:', error);
      }
    };

    loadTimeData();
  }, [checkAndResetNewDay]); // Run only once on mount

  // Recalculate daily average when weekly usage changes
  useEffect(() => {
    const totalWeeklyMinutes = Object.values(weeklyUsage).reduce((sum, time) => sum + time, 0);
    const daysWithUsage = Object.values(weeklyUsage).filter(time => time > 0).length;
    const newDailyAverage = daysWithUsage > 0 ? Math.floor(totalWeeklyMinutes / daysWithUsage) : 0;
    setDailyAverage(newDailyAverage);
    localStorage.setItem('dailyAverageUsage', newDailyAverage.toString());
  }, [weeklyUsage]);

  // Track time every minute
  useEffect(() => {
    const interval = setInterval(() => {
      if (sessionStartTime && !document.hidden) {
        // Check if it's a new day before updating
        const isNewDay = checkAndResetNewDay();
        
        if (!isNewDay) {
          const todayKey = getTodayKey();
          const currentDayName = getCurrentDayName();
          
          // Add 1 minute to today's total time
          setTotalTimeToday(prev => {
            const newTotalTime = prev + 1;
            localStorage.setItem(`timeUsage_${todayKey}`, newTotalTime.toString());
            return newTotalTime;
          });
          
          // Update weekly usage
          setWeeklyUsage(prev => {
            const updated = {
              ...prev,
              [currentDayName]: prev[currentDayName] + 1
            };
            localStorage.setItem('weeklyTimeUsage', JSON.stringify(updated));
            return updated;
          });
          
          console.log(`â° Time updated: 1 minute added`);
        } else {
          console.log('ðŸŒ… New day detected during tracking, counter reset');
        }
      }
    }, 60000); // Update every 60 seconds (1 minute) for accurate tracking

    return () => clearInterval(interval);
  }, [sessionStartTime, checkAndResetNewDay]);

  // Handle page visibility change (when user switches tabs or minimizes)
  useEffect(() => {
    const handleVisibilityChange = () => {
      if (document.hidden) {
        // Page is hidden, pause tracking
        console.log('â¸ï¸ Time tracking paused - user switched tabs or minimized');
      } else {
        // Page is visible, resume tracking
        if (!sessionStartTime) {
          setSessionStartTime(Date.now());
          console.log('â–¶ï¸ Time tracking resumed - user returned to app');
        }
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    
    // Also handle when user focuses back on the window
    const handleFocus = () => {
      if (!sessionStartTime) {
        setSessionStartTime(Date.now());
        console.log('ðŸŽ¯ Time tracking resumed - window focused');
      }
    };
    
    const handleBlur = () => {
      console.log('ðŸ˜´ Window lost focus');
    };

    window.addEventListener('focus', handleFocus);
    window.addEventListener('blur', handleBlur);
    
    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('focus', handleFocus);
      window.removeEventListener('blur', handleBlur);
    };
  }, [sessionStartTime]);

  // Clean up old data (keep only last 7 days)
  useEffect(() => {
    const cleanupOldData = () => {
      try {
        const keys = Object.keys(localStorage);
        const today = new Date();
        
        keys.forEach(key => {
          if (key.startsWith('timeUsage_')) {
            const dateStr = key.replace('timeUsage_', '');
            const dataDate = new Date(dateStr);
            const daysDiff = Math.floor((today - dataDate) / (1000 * 60 * 60 * 24));
            
            // Remove data older than 7 days
            if (daysDiff > 7) {
              localStorage.removeItem(key);
              console.log(`ðŸ—‘ï¸ Removed old data: ${key}`);
            }
          }
        });
      } catch (error) {
        console.error('âŒ Error cleaning up old data:', error);
      }
    };

    // Run cleanup on component mount
    cleanupOldData();
    
    // Run cleanup daily
    const interval = setInterval(cleanupOldData, 24 * 60 * 60 * 1000);
    return () => clearInterval(interval);
  }, []);

  // Privacy mutation
  const [toggleAccountPrivacy] = useMutation(TOGGLE_ACCOUNT_PRIVACY);

  // Fetch current user data to sync privacy setting
  const { data: userData } = useQuery(GET_ME, {
    skip: !user?.id,
    onCompleted: (data) => {
      if (data?.getMe?.isPrivate !== undefined) {
        const backendPrivacy = data.getMe.isPrivate;
        const localPrivacy = JSON.parse(localStorage.getItem('isPrivateAccount') || 'false');
        
        if (backendPrivacy !== localPrivacy) {
          setIsPrivateAccount(backendPrivacy);
          localStorage.setItem('isPrivateAccount', JSON.stringify(backendPrivacy));
          console.log(`ðŸ”„ Synced privacy setting: ${backendPrivacy}`);
        }
      }
    }
  });

  // Fetch saved posts and videos
  const { data: savedPostsData, loading: savedPostsLoading, refetch: refetchSavedPosts, error: savedPostsError } = useQuery(GET_SAVED_POSTS, {
    fetchPolicy: 'cache-and-network',
    pollInterval: 10000,
    notifyOnNetworkStatusChange: true,
    errorPolicy: 'all',
    onCompleted: (data) => {
      console.log('âœ… Saved posts fetched successfully:', data?.getSavedPosts?.length || 0);
    },
    onError: (error) => {
      console.error('âŒ Error fetching saved posts:', error);
    }
  });
  
  const { data: savedVideosData, loading: savedVideosLoading, refetch: refetchSavedVideos, error: savedVideosError } = useQuery(GET_SAVED_VIDEOS, {
    fetchPolicy: 'cache-and-network',
    pollInterval: 10000,
    notifyOnNetworkStatusChange: true,
    errorPolicy: 'all',
    onCompleted: (data) => {
      console.log('âœ… Saved videos fetched successfully:', data?.getSavedVideos?.length || 0);
    },
    onError: (error) => {
      console.error('âŒ Error fetching saved videos:', error);
    }
  });

  // GraphQL query to fetch user stories
  const { data: userStoriesData, loading: storiesLoading, error: storiesError, refetch: refetchStories } = useQuery(GET_USER_STORIES, {
    variables: { userId: user?.id },
    skip: !user?.id,
    errorPolicy: 'all',
    fetchPolicy: 'cache-and-network'
  });

  // Notification Settings State
  const [notificationSettings, setNotificationSettings] = useState(() => {
    try {
      const saved = localStorage.getItem('notificationSettings');
      if (saved) {
        return JSON.parse(saved);
      }
    } catch (error) {
      console.error('âŒ Error loading notification settings:', error);
    }
    
    return {
      pushNotifications: true,
      likes: true,
      comments: true,
      newFollowers: true,
      directMessages: true,
      videoChats: true,
      liveVideos: false,
      emailNotifications: true,
      emailReminders: false,
      emailUpdates: true,
      smsNotifications: false,
      smsSecurityAlerts: true,
      activityStatus: true,
      readReceipts: true,
      shoppingUpdates: false,
      orderUpdates: true
    };
  });

  const settingsOptions = [
    {
      id: 'saved',
      title: 'Saved',
      subtitle: 'Save posts and stories',
      icon: BookmarkIcon,
      color: 'text-blue-600',
      bgColor: 'bg-blue-50'
    },
    {
      id: 'archive',
      title: 'Archive',
      subtitle: 'Posts and stories',
      icon: ArchiveBoxIcon,
      color: 'text-purple-600',
      bgColor: 'bg-purple-50'
    },
    {
      id: 'timeManagement',
      title: 'Time Management',
      subtitle: 'Manage your time and usage',
      icon: ClockIcon,
      color: 'text-orange-600',
      bgColor: 'bg-orange-50'
    },
    {
      id: 'activity',
      title: 'Your Activity',
      subtitle: 'Review your activity on Instagram',
      icon: ChartBarIcon,
      color: 'text-green-600',
      bgColor: 'bg-green-50'
    },
    {
      id: 'hideStoryName',
      title: 'Hide Your Story Name',
      subtitle: 'Hide your name from appearing on your stories',
      icon: EyeSlashIcon,
      color: 'text-purple-600',
      bgColor: 'bg-purple-50'
    },
    {
      id: 'notifications',
      title: 'Notifications',
      subtitle: 'Push notifications, email and SMS',
      icon: BellIcon,
      color: 'text-yellow-600',
      bgColor: 'bg-yellow-50'
    },
    {
      id: 'privacy',
      title: 'Account Privacy',
      subtitle: 'Manage your account privacy',
      icon: LockClosedIcon,
      color: 'text-red-600',
      bgColor: 'bg-red-50'
    },
    {
      id: 'security',
      title: 'Security',
      subtitle: 'Login security and account access',
      icon: ShieldCheckIcon,
      color: 'text-indigo-600',
      bgColor: 'bg-indigo-50'
    },
    {
      id: 'blocked',
      title: 'Blocked',
      subtitle: 'Manage blocked accounts',
      icon: NoSymbolIcon,
      color: 'text-gray-600',
      bgColor: 'bg-gray-50'
    },
    {
      id: 'help',
      title: 'Help',
      subtitle: 'Help center and support',
      icon: QuestionMarkCircleIcon,
      color: 'text-teal-600',
      bgColor: 'bg-teal-50'
    },
    {
      id: 'about',
      title: 'About',
      subtitle: 'App info and policies',
      icon: InformationCircleIcon,
      color: 'text-orange-600',
      bgColor: 'bg-orange-50'
    }
  ];

  const privacyOptions = [
    {
      title: 'Private Account',
      subtitle: 'When your account is private, only people you approve can see your photos and videos on Instagram',
      icon: LockClosedIcon,
      color: 'text-red-600',
      bgColor: 'bg-red-50',
      toggle: true
    }
  ];

  // Toggle private account setting
  const togglePrivateAccount = async () => {
    try {
      const newValue = !isPrivateAccount;
      
      const result = await toggleAccountPrivacy({
        variables: { userId: user?.id }
      });
      
      if (result.data?.toggleAccountPrivacy) {
        setIsPrivateAccount(newValue);
        localStorage.setItem('isPrivateAccount', JSON.stringify(newValue));
        console.log(`ðŸ”’ Private account ${newValue ? 'enabled' : 'disabled'}`);
      }
    } catch (error) {
      console.error('âŒ Error toggling account privacy:', error);
      setIsPrivateAccount(!isPrivateAccount);
    }
  };

  // Toggle hide story name setting
  const toggleHideStoryName = () => {
    try {
      const newValue = !hideStoryName;
      setHideStoryName(newValue);
      localStorage.setItem('hideStoryName', JSON.stringify(newValue));
      console.log(`ðŸ‘ï¸ Hide story name ${newValue ? 'enabled' : 'disabled'}`);
    } catch (error) {
      console.error('âŒ Error toggling hide story name:', error);
      setHideStoryName(!hideStoryName);
    }
  };

  const toggleNotificationSetting = (key) => {
    console.log(`ðŸ”” Toggling notification setting: ${key}`);
    
    setNotificationSettings(prev => {
      const newSettings = {
        ...prev,
        [key]: !prev[key]
      };
      
      try {
        localStorage.setItem('notificationSettings', JSON.stringify(newSettings));
        console.log(`âœ… Notification setting ${key} saved:`, newSettings[key]);
      } catch (error) {
        console.error('âŒ Error saving notification settings:', error);
      }
      
      return newSettings;
    });
  };

  const ToggleSwitch = ({ enabled, onToggle }) => {
    const handleClick = () => {
      console.log('ðŸŽ¯ ToggleSwitch clicked, current state:', enabled);
      if (onToggle) {
        onToggle();
      } else {
        console.error('âŒ No onToggle function provided to ToggleSwitch');
      }
    };

    return (
      <button
        onClick={handleClick}
        className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 ${
          enabled ? 'bg-blue-600' : 'bg-gray-200'
        }`}
      >
        <span
          className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
            enabled ? 'translate-x-6' : 'translate-x-1'
          }`}
        />
      </button>
    );
  };

  const renderSettingItem = (item, onClick) => (
    <div
      key={item.id || item.title}
      className="flex items-center justify-between p-4 hover:bg-gray-50 transition-colors duration-200 cursor-pointer"
      onClick={item.toggle ? undefined : onClick}
    >
      <div className="flex items-center space-x-4">
        <div className={`p-2 rounded-full ${item.bgColor || 'bg-gray-100'}`}>
          <item.icon className={`w-6 h-6 ${item.color || 'text-gray-600'}`} />
        </div>
        <div>
          <h3 className="font-medium text-gray-900">{item.title}</h3>
          <p className="text-sm text-gray-500">{item.subtitle}</p>
        </div>
      </div>
      <div className="flex items-center space-x-2">
        {item.toggle && item.title === 'Private Account' && (
          <ToggleSwitch
            enabled={isPrivateAccount}
            onToggle={togglePrivateAccount}
          />
        )}

        {item.toggle && item.title !== 'Private Account' && item.title !== 'Hide Your Story Name' && (
          <ToggleSwitch
            enabled={true}
            onToggle={() => {}}
          />
        )}
        {!item.toggle && <ChevronRightIcon className="w-5 h-5 text-gray-400" />}
      </div>
    </div>
  );

  const renderMainSettings = () => (
    <div className="bg-white">
      <div className="sticky top-0 bg-white border-b border-gray-200 px-4 py-3 flex items-center">
        <button onClick={onBack} className="mr-4">
          <ArrowLeftIcon className="w-6 h-6 text-gray-700" />
        </button>
        <h1 className="text-xl font-semibold text-gray-900">Settings</h1>
      </div>

      <div className="divide-y divide-gray-200">
        {settingsOptions.map((option) =>
          renderSettingItem(option, () => {
            console.log(`ðŸŽ¯ Settings button clicked: ${option.title} (${option.id})`);
            if (option.id === 'saved') {
              console.log('ðŸ“š Opening Saved section');
              setActiveSection('saved');
            } else if (option.id === 'archive') {
              console.log('ðŸ“¦ Opening Archive section');
              setActiveSection('archive');
            } else if (option.id === 'timeManagement') {
              console.log('â° Opening Time Management section');
              setActiveSection('timeManagement');
            } else if (option.id === 'blocked') {
              console.log('ðŸš« Opening Blocked section');
              setActiveSection('blocked');
            } else if (option.id === 'notifications') {
              console.log('ðŸ”” Opening Notifications section');
              setActiveSection('notifications');
            } else if (option.id === 'activity') {
              console.log('ðŸ“Š Opening Activity section');
              setActiveSection('activity');
            } else if (option.id === 'hideStoryName') {
              console.log('ðŸ‘ï¸ Opening Hide Story Name section');
              setActiveSection('hideStoryName');
            } else if (option.id === 'privacy') {
              console.log('ðŸ”’ Opening Privacy section');
              setActiveSection('privacy');
            } else if (option.id === 'security') {
              console.log('ðŸ›¡ï¸ Opening Security section');
              setActiveSection('security');
            } else {
              console.log(`â“ Unhandled option clicked: ${option.title}`);
            }
          })
        )}
      </div>
    </div>
  );

  const renderTimeManagementSection = () => (
    <div className="bg-white min-h-screen">
      <div className="sticky top-0 bg-white border-b border-gray-200 px-4 py-3 flex items-center">
        <button onClick={() => setActiveSection(null)} className="mr-4">
          <ArrowLeftIcon className="w-6 h-6 text-gray-700" />
        </button>
        <h1 className="text-xl font-semibold text-gray-900">Time management</h1>
      </div>
      
      <div className="p-6">
        {/* Daily Average Section - Instagram Style */}
        <div className="text-center mb-8">
          <div className="text-6xl font-light text-gray-900 mb-2">
            {dailyAverage > 0 ? formatTime(dailyAverage) : '0m'}
          </div>
          <div className="text-lg font-medium text-gray-900 mb-1">Daily average</div>
          <div className="text-sm text-gray-500 leading-relaxed max-w-xs mx-auto">
            Average time that you spent per day using the Instagram app on this device in the last week. 
            <span className="text-blue-500 cursor-pointer"> Learn more about balancing your time online.</span>
          </div>
        </div>

        {/* Weekly Chart - Instagram Style */}
        <div className="mb-8">
          <div className="flex items-end justify-between h-32 mb-4">
            {Object.entries(weeklyUsage).map(([day, minutes]) => {
              const maxHeight = Math.max(...Object.values(weeklyUsage));
              const height = maxHeight > 0 ? (minutes / maxHeight) * 100 : 0;
              const isToday = day === getCurrentDayName();
              
              return (
                <div key={day} className="flex flex-col items-center flex-1">
                  <div className="flex items-end h-24 mb-2">
                    <div 
                      className={`w-6 rounded-t transition-all duration-300 ${
                        isToday ? 'bg-purple-600' : 'bg-purple-500'
                      }`}
                      style={{ height: `${height}%`, minHeight: minutes > 0 ? '8px' : '2px' }}
                    ></div>
                  </div>
                  <div className={`text-xs ${isToday ? 'font-semibold text-gray-900' : 'text-gray-500'}`}>
                    {day.slice(0, 3)}
                  </div>
                  {isToday && (
                    <div className="text-xs font-semibold text-gray-900 mt-1">Today</div>
                  )}
                </div>
              );
            })}
          </div>

          {/* Time labels */}
          <div className="flex justify-between text-xs text-gray-500 mb-6">
            {Object.entries(weeklyUsage).map(([day, minutes]) => (
              <div key={day} className="flex-1 text-center">
                {formatTime(minutes)}
              </div>
            ))}
          </div>
        </div>

        {/* Today's Usage */}
        <div className="bg-gray-50 rounded-lg p-4 mb-6">
          <div className="flex justify-between items-center">
            <div>
              <div className="text-lg font-semibold text-gray-900">Today</div>
              <div className="text-sm text-gray-500">Time spent today</div>
            </div>
            <div className="text-2xl font-light text-gray-900">
              {formatTime(totalTimeToday)}
            </div>
          </div>
        </div>

        {/* Debug Information */}
        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mb-6">
          <h3 className="text-sm font-medium text-yellow-800 mb-2">Debug Information</h3>
          <div className="text-xs text-yellow-700 space-y-1">
            <div>Session Start: {sessionStartTime ? new Date(sessionStartTime).toLocaleTimeString() : 'Not started'}</div>
            <div>Today's Total: {totalTimeToday} minutes</div>
            <div>Daily Average: {dailyAverage} minutes</div>
            <div>Current Day: {getCurrentDayName()}</div>
            <div>Today Key: {getTodayKey()}</div>
            <div>Last Tracked Day: {localStorage.getItem('lastTrackedDay') || 'None'}</div>
          </div>
          
          <div className="mt-4 flex space-x-2">
            <button 
              onClick={() => {
                // Load demo data
                const demoWeeklyData = {
                  Monday: 45,
                  Tuesday: 67,
                  Wednesday: 23,
                  Thursday: 89,
                  Friday: 34,
                  Saturday: 156,
                  Sunday: 78
                };
                const todayUsage = demoWeeklyData[getCurrentDayName()];
                
                setWeeklyUsage(demoWeeklyData);
                setTotalTimeToday(todayUsage);
                
                // Save to localStorage
                localStorage.setItem('weeklyTimeUsage', JSON.stringify(demoWeeklyData));
                const todayKey = getTodayKey();
                localStorage.setItem(`timeUsage_${todayKey}`, todayUsage.toString());
                
                console.log('ðŸ“Š Demo data loaded');
              }}
              className="px-4 py-2 bg-yellow-500 text-white rounded-md hover:bg-yellow-600 transition-colors text-sm"
            >
              Load Demo Data
            </button>
            <button 
              onClick={() => {
                // Clear all data
                setWeeklyUsage({
                  Monday: 0,
                  Tuesday: 0,
                  Wednesday: 0,
                  Thursday: 0,
                  Friday: 0,
                  Saturday: 0,
                  Sunday: 0
                });
                setTotalTimeToday(0);
                setDailyAverage(0);
                
                // Clear localStorage
                const keys = Object.keys(localStorage);
                keys.forEach(key => {
                  if (key.startsWith('timeUsage_') || key === 'weeklyTimeUsage' || key === 'dailyAverageUsage') {
                    localStorage.removeItem(key);
                  }
                });
                
                console.log('ðŸ—‘ï¸ All data cleared');
              }}
              className="ml-2 px-4 py-2 bg-red-500 text-white rounded-md hover:bg-red-600 transition-colors text-sm"
            >
              Clear Data
            </button>
          </div>
        </div>
      </div>
    </div>
  );

  // Placeholder render functions for other sections
  const renderSavedSection = () => (
    <div className="bg-white min-h-screen">
      <div className="sticky top-0 bg-white border-b border-gray-200 px-4 py-3 flex items-center">
        <button onClick={() => setActiveSection(null)} className="mr-4">
          <ArrowLeftIcon className="w-6 h-6 text-gray-700" />
        </button>
        <h1 className="text-xl font-semibold text-gray-900">Saved</h1>
      </div>
      <div className="p-4">
        <div className="text-center py-12">
          <BookmarkIcon className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">No saved posts</h3>
          <p className="text-gray-500">Posts you save will appear here</p>
        </div>
      </div>
    </div>
  );

  const renderArchiveSection = () => (
    <div className="bg-white min-h-screen">
      <div className="sticky top-0 bg-white border-b border-gray-200 px-4 py-3 flex items-center">
        <button onClick={() => setActiveSection(null)} className="mr-4">
          <ArrowLeftIcon className="w-6 h-6 text-gray-700" />
        </button>
        <h1 className="text-xl font-semibold text-gray-900">Archive</h1>
      </div>
      <div className="p-4">
        <div className="text-center py-12">
          <ArchiveBoxIcon className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">No archived posts</h3>
          <p className="text-gray-500">Posts you archive will appear here</p>
        </div>
      </div>
    </div>
  );

  const renderBlockedSection = () => (
    <div className="bg-white min-h-screen">
      <div className="sticky top-0 bg-white border-b border-gray-200 px-4 py-3 flex items-center">
        <button onClick={() => setActiveSection(null)} className="mr-4">
          <ArrowLeftIcon className="w-6 h-6 text-gray-700" />
        </button>
        <h1 className="text-xl font-semibold text-gray-900">Blocked</h1>
      </div>
      <div className="p-4">
        <div className="text-center py-12">
          <NoSymbolIcon className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">No blocked accounts</h3>
          <p className="text-gray-500">Accounts you block will appear here</p>
        </div>
      </div>
    </div>
  );

  const renderNotificationsSection = () => (
    <div className="bg-white min-h-screen">
      <div className="sticky top-0 bg-white border-b border-gray-200 px-4 py-3 flex items-center">
        <button onClick={() => setActiveSection(null)} className="mr-4">
          <ArrowLeftIcon className="w-6 h-6 text-gray-700" />
        </button>
        <h1 className="text-xl font-semibold text-gray-900">Notifications</h1>
      </div>
      
      <div className="divide-y divide-gray-200">
        {/* Push Notifications */}
        <div className="p-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-medium text-gray-900">Push Notifications</h3>
              <p className="text-sm text-gray-500">Receive notifications on your device</p>
            </div>
            <ToggleSwitch
              enabled={notificationSettings.pushNotifications}
              onToggle={() => toggleNotificationSetting('pushNotifications')}
            />
          </div>
        </div>

        {/* Likes */}
        <div className="p-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-medium text-gray-900">Likes</h3>
              <p className="text-sm text-gray-500">When someone likes your posts</p>
            </div>
            <ToggleSwitch
              enabled={notificationSettings.likes}
              onToggle={() => toggleNotificationSetting('likes')}
            />
          </div>
        </div>

        {/* Comments */}
        <div className="p-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-medium text-gray-900">Comments</h3>
              <p className="text-sm text-gray-500">When someone comments on your posts</p>
            </div>
            <ToggleSwitch
              enabled={notificationSettings.comments}
              onToggle={() => toggleNotificationSetting('comments')}
            />
          </div>
        </div>

        {/* New Followers */}
        <div className="p-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-medium text-gray-900">New Followers</h3>
              <p className="text-sm text-gray-500">When someone follows you</p>
            </div>
            <ToggleSwitch
              enabled={notificationSettings.newFollowers}
              onToggle={() => toggleNotificationSetting('newFollowers')}
            />
          </div>
        </div>

        {/* Direct Messages */}
        <div className="p-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-medium text-gray-900">Direct Messages</h3>
              <p className="text-sm text-gray-500">When you receive a message</p>
            </div>
            <ToggleSwitch
              enabled={notificationSettings.directMessages}
              onToggle={() => toggleNotificationSetting('directMessages')}
            />
          </div>
        </div>
      </div>
    </div>
  );

  const renderActivitySection = () => (
    <div className="bg-white min-h-screen">
      <div className="sticky top-0 bg-white border-b border-gray-200 px-4 py-3 flex items-center">
        <button onClick={() => setActiveSection(null)} className="mr-4">
          <ArrowLeftIcon className="w-6 h-6 text-gray-700" />
        </button>
        <h1 className="text-xl font-semibold text-gray-900">Your Activity</h1>
      </div>
      <div className="p-4">
        <div className="text-center py-12">
          <ChartBarIcon className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">Activity Overview</h3>
          <p className="text-gray-500">Review your activity on the platform</p>
        </div>
      </div>
    </div>
  );

  const renderHideStoryNameSection = () => (
    <div className="bg-white min-h-screen">
      <div className="sticky top-0 bg-white border-b border-gray-200 px-4 py-3 flex items-center">
        <button onClick={() => setActiveSection(null)} className="mr-4">
          <ArrowLeftIcon className="w-6 h-6 text-gray-700" />
        </button>
        <h1 className="text-xl font-semibold text-gray-900">Hide Your Story Name</h1>
      </div>
      
      <div className="p-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="font-medium text-gray-900">Hide Your Story Name</h3>
            <p className="text-sm text-gray-500">When enabled, your name won't appear on your stories</p>
          </div>
          <ToggleSwitch
            enabled={hideStoryName}
            onToggle={toggleHideStoryName}
          />
        </div>
      </div>
    </div>
  );

  const renderPrivacySection = () => (
    <div className="bg-white min-h-screen">
      <div className="sticky top-0 bg-white border-b border-gray-200 px-4 py-3 flex items-center">
        <button onClick={() => setActiveSection(null)} className="mr-4">
          <ArrowLeftIcon className="w-6 h-6 text-gray-700" />
        </button>
        <h1 className="text-xl font-semibold text-gray-900">Privacy</h1>
      </div>
      <div className="divide-y divide-gray-200">
        {privacyOptions.map((option) =>
          renderSettingItem(option, () => {
            if (option.title === 'Private Account') {
              togglePrivateAccount();
            }
          })
        )}
      </div>
    </div>
  );

  const renderSecuritySection = () => (
    <div className="bg-white min-h-screen">
      <div className="sticky top-0 bg-white border-b border-gray-200 px-4 py-3 flex items-center">
        <button onClick={() => setActiveSection(null)} className="mr-4">
          <ArrowLeftIcon className="w-6 h-6 text-gray-700" />
        </button>
        <h1 className="text-xl font-semibold text-gray-900">Security</h1>
      </div>
      <div className="p-4">
        <div className="text-center py-12">
          <ShieldCheckIcon className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">Security Settings</h3>
          <p className="text-gray-500">Manage your account security</p>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-gray-50">
      {activeSection === 'saved' && renderSavedSection()}
      {activeSection === 'archive' && renderArchiveSection()}
      {activeSection === 'timeManagement' && renderTimeManagementSection()}
      {activeSection === 'blocked' && renderBlockedSection()}
      {activeSection === 'notifications' && renderNotificationsSection()}
      {activeSection === 'activity' && renderActivitySection()}
      {activeSection === 'hideStoryName' && renderHideStoryNameSection()}
      {activeSection === 'privacy' && renderPrivacySection()}
      {activeSection === 'security' && renderSecuritySection()}
      {!activeSection && renderMainSettings()}
      
      {/* Saved Post Modal */}
      <SavedPostModal
        isOpen={showPostModal}
        onClose={() => setShowPostModal(false)}
        post={selectedPost}
        savedPost={selectedSavedPost}
        onPrevious={() => {}}
        onNext={() => {}}
        hasPrevious={false}
        hasNext={false}
      />
    </div>
  );
};

export default Settings;

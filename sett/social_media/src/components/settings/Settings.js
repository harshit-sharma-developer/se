import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useLazyQuery } from '@apollo/client';
import { GET_SAVED_POSTS, GET_SAVED_VIDEOS, GET_ARCHIVED_POSTS, GET_USER_STORIES, TOGGLE_ACCOUNT_PRIVACY, GET_ME, GET_ALL_USERS, LIKE_POST, COMMENT_POST, LIKE_VIDEO, COMMENT_ON_VIDEO, UNARCHIVE_POST, SEARCH_USERS, GET_USER_INFO } from '../../graphql/mutations';
import { GetTokenFromCookie } from '../getToken/GetToken';
// import SavedPostModal from '../share/SavedPostModal';
// import SocialPost from '../socialPost/SocialPost';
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
  const [showReelViewer, setShowReelViewer] = useState(false);
  const [reelItems, setReelItems] = useState([]);
  const [currentReelIndex, setCurrentReelIndex] = useState(0);
  const [showPostViewer, setShowPostViewer] = useState(false);
  const [postItemsSimple, setPostItemsSimple] = useState([]);
  const [currentPostViewIndex, setCurrentPostViewIndex] = useState(0);
  const [showStoryViewer, setShowStoryViewer] = useState(false);
  const [currentStoryIndex, setCurrentStoryIndex] = useState(0);
  const [showStoryList, setShowStoryList] = useState(false);
  
  // Privacy settings
  const [isPrivateAccount, setIsPrivateAccount] = useState(() => {
    const saved = localStorage.getItem('isPrivateAccount');
    return saved ? JSON.parse(saved) : false;
  });
  const [isPrivacyUpdating, setIsPrivacyUpdating] = useState(false);

  // Hidden users metadata (for immediate avatar/name display)
  const [hiddenUsersMeta, setHiddenUsersMeta] = useState(() => {
    try {
      const raw = localStorage.getItem('hiddenUsersMeta');
      return raw ? JSON.parse(raw) : {};
    } catch {
      return {};
    }
  });
  const persistHiddenUsersMeta = (updater) => {
    setHiddenUsersMeta(prev => {
      const next = typeof updater === 'function' ? updater(prev) : updater;
      try { localStorage.setItem('hiddenUsersMeta', JSON.stringify(next)); } catch {}
      return next;
    });
  };

  // Blocked users metadata (for immediate avatar/name display in Blocked list)
  const [blockedUsersMeta, setBlockedUsersMeta] = useState(() => {
    try {
      const raw = localStorage.getItem('blockedUsersMeta');
      return raw ? JSON.parse(raw) : {};
    } catch {
      return {};
    }
  });
  const persistBlockedUsersMeta = (updater) => {
    setBlockedUsersMeta(prev => {
      const next = typeof updater === 'function' ? updater(prev) : updater;
      try { localStorage.setItem('blockedUsersMeta', JSON.stringify(next)); } catch {}
      return next;
    });
  };

//   const [savedTab, setSavedTab] = useState('all');
//   const [selectedPost, setSelectedPost] = useState(null);
//   const [selectedSavedPost, setSelectedSavedPost] = useState(null);
//   const [selectedArchivedPost, setSelectedArchivedPost] = useState(null);
//   const [showPostModal, setShowPostModal] = useState(false);
//   const [showArchivedPostModal, setShowArchivedPostModal] = useState(false);
//   const [currentPostIndex, setCurrentPostIndex] = useState(0);
//   const [currentPostsList, setCurrentPostsList] = useState([]);
//   const [isPrivateAccount, setIsPrivateAccount] = useState(() => {
//     const saved = localStorage.getItem('isPrivateAccount');
//     return saved ? JSON.parse(saved) : false;
//   });

//   const navigate = useNavigate();

  // Privacy mutation
  const [toggleAccountPrivacy] = useMutation(TOGGLE_ACCOUNT_PRIVACY);
  
//   // Activity mutations for like and comment functionality
//   const [likePost] = useMutation(LIKE_POST, { errorPolicy: 'all' });
//   const [commentPost] = useMutation(COMMENT_POST, { errorPolicy: 'all' });
//   const [likeVideo] = useMutation(LIKE_VIDEO, { errorPolicy: 'all' });
//   const [commentOnVideo] = useMutation(COMMENT_ON_VIDEO, { errorPolicy: 'all' });

  // Fetch current user data to sync privacy setting
  const { data: userData, refetch: refetchUserData } = useQuery(GET_ME, {
    skip: !user?.id,
    fetchPolicy: 'cache-and-network',
    onCompleted: (data) => {
      if (data?.getMe?.isPrivate !== undefined) {
        const backendPrivacy = data.getMe.isPrivate;
        setIsPrivateAccount(backendPrivacy);
        localStorage.setItem('isPrivateAccount', JSON.stringify(backendPrivacy));
        console.log(`🔄 Synced privacy setting from backend: ${backendPrivacy}`);
      }
    },
    onError: (error) => {
      console.error('❌ Error fetching user privacy setting:', error);
      // Fallback to localStorage if backend fails
      const localPrivacy = JSON.parse(localStorage.getItem('isPrivateAccount') || 'false');
      setIsPrivateAccount(localPrivacy);
    }
  });

//   // Fetch all users for hide story feature
//   const { data: allUsersData, loading: usersLoading, error: usersError } = useQuery(GET_ALL_USERS, {
//     errorPolicy: 'all',
//     onCompleted: (data) => {
//       console.log('👥 Fetched real users from database:', data?.users?.length || 0);
//     },
//     onError: (error) => {
//       console.error('❌ Error fetching users:', error);
//     }
//   });

  // Saved posts and videos queries
  const { data: savedPostsData, loading: savedPostsLoading, refetch: refetchSavedPosts } = useQuery(GET_SAVED_POSTS, {
    skip: !user?.id,
    fetchPolicy: 'cache-and-network',
    onCompleted: (data) => {
      console.log('✅ Saved posts fetched:', data?.getSavedPosts?.length || 0);
    },
    onError: (error) => {
      console.error('❌ Error fetching saved posts:', error);
    }
  });

  const { data: savedVideosData, loading: savedVideosLoading, refetch: refetchSavedVideos } = useQuery(GET_SAVED_VIDEOS, {
    skip: !user?.id,
    fetchPolicy: 'cache-and-network',
    onCompleted: (data) => {
      console.log('✅ Saved videos fetched:', data?.getSavedVideos?.length || 0);
    },
    onError: (error) => {
      console.error('❌ Error fetching saved videos:', error);
    }
  });

  // Archived posts query (backend)
  const { data: archivedPostsData, loading: archivedPostsQueryLoading, refetch: refetchArchivedPosts } = useQuery(GET_ARCHIVED_POSTS, {
    skip: !user?.id,
    fetchPolicy: 'cache-and-network',
    onCompleted: (data) => {
      console.log('✅ Archived posts fetched:', data?.getArchivedPosts?.length || 0);
    },
    onError: (error) => {
      console.error('❌ Error fetching archived posts:', error);
    }
  });

  const [unarchivePostMutation] = useMutation(UNARCHIVE_POST, { errorPolicy: 'all' });

  // Local saved posts state for fallback
  const [localSavedPosts, setLocalSavedPosts] = useState([]);
  const [localSavedVideos, setLocalSavedVideos] = useState([]);

  // Archive posts state
  const [localArchivedPosts, setLocalArchivedPosts] = useState([]);
  const [archivedPostsLoading, setArchivedPostsLoading] = useState(false);
  
  // Archive stories state
  const [archivedStories, setArchivedStories] = useState([]);
//   const [showStoryArchive, setShowStoryArchive] = useState(false);
//   const [selectedStory, setSelectedStory] = useState(null);
//   const [showStoryViewer, setShowStoryViewer] = useState(false);
//   const [brokenImageStories, setBrokenImageStories] = useState(new Set());
//   const [isCleaningStories, setIsCleaningStories] = useState(false);

  // Activity tracking state
  const [likedPosts, setLikedPosts] = useState([]);
  const [commentedPosts, setCommentedPosts] = useState([]);
  const [activityTab, setActivityTab] = useState('likes'); // 'likes' or 'comments'

  // Time management state
  const [sessionStartTime, setSessionStartTime] = useState(null);
  const [totalTimeSpent, setTotalTimeSpent] = useState(0); // in seconds
  const [dailyTimeSpent, setDailyTimeSpent] = useState(0); // in seconds
  const [weeklyTimeSpent, setWeeklyTimeSpent] = useState(0); // in seconds
  const [timeStats, setTimeStats] = useState({
    today: 0,
    yesterday: 0,
    thisWeek: 0,
    lastWeek: 0,
    average: 0
  });

  // Hide Story state
  const [hiddenFromStory, setHiddenFromStory] = useState([]);
  const [hideSearch, setHideSearch] = useState('');

  // Initialize hiddenFromStory from localStorage once
  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem('hiddenFromStory') || '[]');
      if (Array.isArray(saved)) setHiddenFromStory(saved);
    } catch {}
  }, []);

  const updateHiddenId = useCallback((oldId, newId) => {
    if (!newId || oldId === newId) return;
    setHiddenFromStory(prev => {
      if (prev.includes(newId)) {
        // Already exists; remove old
        const filtered = prev.filter(x => x !== oldId);
        try { localStorage.setItem('hiddenFromStory', JSON.stringify(filtered)); } catch {}
        return filtered;
      }
      const next = prev.map(x => (x === oldId ? newId : x));
      try { localStorage.setItem('hiddenFromStory', JSON.stringify(next)); } catch {}
      return next;
    });
    // Move any saved meta from old key to new key
    persistHiddenUsersMeta(prev => {
      const copy = { ...prev };
      if (copy[oldId] && !copy[newId]) {
        copy[newId] = copy[oldId];
      }
      delete copy[oldId];
      return copy;
    });
  }, []);
//   const [searchQuery, setSearchQuery] = useState('');
//   const [allUsers, setAllUsers] = useState([]);
//   const [usersLoaded, setUsersLoaded] = useState(false);

//   // Activity interaction state
//   const [commentInputs, setCommentInputs] = useState({}); // Store comment inputs for each post
//   const [showCommentInput, setShowCommentInput] = useState({}); // Track which posts have comment input visible

  // Load local saved posts from localStorage
  const loadLocalSavedPosts = useCallback(() => {
    try {
      const savedPosts = JSON.parse(localStorage.getItem('savedPosts') || '[]');
      const savedVideos = JSON.parse(localStorage.getItem('savedVideos') || '[]');
      console.log('📚 Loaded saved posts from localStorage:', savedPosts.length);
      console.log('🎬 Loaded saved videos from localStorage:', savedVideos.length);
      
      // No sample data creation - only load real data
      if (savedPosts.length === 0 && savedVideos.length === 0) {
        console.log('📚 No saved posts found - archive will be empty until you save real posts');
        setLocalSavedPosts([]);
        setLocalSavedVideos([]);
      } else {
        setLocalSavedPosts(savedPosts);
        setLocalSavedVideos(savedVideos);
      }
    } catch (error) {
      console.error('❌ Error loading saved posts from localStorage:', error);
      setLocalSavedPosts([]);
      setLocalSavedVideos([]);
    }
  }, []);

  // Load local archived posts from localStorage
  const loadLocalArchivedPosts = useCallback(() => {
    try {
      const archivedPosts = JSON.parse(localStorage.getItem('archivedPosts') || '[]');
      console.log('📦 Loaded archived posts from localStorage:', archivedPosts.length);
      
      // No sample data creation - only load real data
      if (archivedPosts.length === 0) {
        console.log('📦 No archived posts found - archive will be empty until you archive real posts');
        setLocalArchivedPosts([]);
      } else {
        setLocalArchivedPosts(archivedPosts);
      }
    } catch (error) {
      console.error('❌ Error loading archived posts from localStorage:', error);
      setLocalArchivedPosts([]);
    }
  }, [user]);

  // Load archived stories from localStorage
  const loadArchivedStories = useCallback(() => {
    try {
      const stories = JSON.parse(localStorage.getItem('archivedStories') || '[]');
      console.log('📚 Loaded archived stories from localStorage:', stories.length);
      
      // No sample data creation - only load real data
      if (stories.length === 0) {
        console.log('📚 No archived stories found - archive will be empty until you post real stories');
        setArchivedStories([]);
      } else {
        setArchivedStories(stories);
      }
    } catch (error) {
      console.error('❌ Error loading archived stories from localStorage:', error);
      setArchivedStories([]);
    }
  }, []);

  // Toggle private account setting
  const togglePrivateAccount = async () => {
    if (isPrivacyUpdating) return;
    if (!user?.id) {
      alert('Please login first');
      return;
    }
    const previousValue = isPrivateAccount;
    const optimisticValue = !previousValue;
    try {
      setIsPrivacyUpdating(true);
      // Optimistic UI update
      setIsPrivateAccount(optimisticValue);
      localStorage.setItem('isPrivateAccount', JSON.stringify(optimisticValue));

      // Fire mutation (result shape may vary); we will verify via refetch
      await toggleAccountPrivacy({
        variables: { userId: String(user.id) },
        errorPolicy: 'all'
      });

      // Verify via GET_ME
      let backendPrivacy;
      try {
        const refetched = await refetchUserData();
        backendPrivacy = refetched?.data?.getMe?.isPrivate;
      } catch {}

      if (typeof backendPrivacy === 'boolean') {
        setIsPrivateAccount(backendPrivacy);
        localStorage.setItem('isPrivateAccount', JSON.stringify(backendPrivacy));
        setIsPrivacyUpdating(false);
        return;
      }

      // If refetch didn't return a boolean, assume success if optimistic changed; otherwise revert
      if (optimisticValue === !previousValue) {
        // Keep optimistic and exit silently
        setIsPrivacyUpdating(false);
        return;
      }

      // Keep optimistic state; don't show blocking alert
      setIsPrivateAccount(optimisticValue);
      localStorage.setItem('isPrivateAccount', JSON.stringify(optimisticValue));
      setIsPrivacyUpdating(false);
    } catch (error) {
      console.error('❌ Error toggling account privacy:', error);
      // Keep optimistic state; avoid blocking alert
      setIsPrivateAccount(optimisticValue);
      localStorage.setItem('isPrivateAccount', JSON.stringify(optimisticValue));
      setIsPrivacyUpdating(false);
    }
  };

  // Function to check for any stories that might need archiving (legacy support)
  const autoArchiveStories = useCallback(() => {
    try {
      // Get all stories from localStorage
      const allStories = JSON.parse(localStorage.getItem('allStories') || '[]');
      
      console.log(`🔍 Checking ${allStories.length} stories for any that need archiving...`);
      
      // Filter stories that are not already archived (stories are now archived immediately upon posting)
      const storiesToArchive = allStories.filter(story => !story.isArchived);
      
      if (storiesToArchive.length > 0) {
        console.log(`📅 Found ${storiesToArchive.length} stories that need archiving (legacy stories)`);
        
        // Mark stories as archived
        const updatedAllStories = allStories.map(story => {
          if (storiesToArchive.some(s => s.id === story.id)) {
            return { ...story, isArchived: true, archivedAt: new Date().toISOString() };
          }
          return story;
        });
        
        // Update all stories
        localStorage.setItem('allStories', JSON.stringify(updatedAllStories));
        
        // Add to archived stories with enhanced data
        const currentArchivedStories = JSON.parse(localStorage.getItem('archivedStories') || '[]');
        const newArchivedStories = storiesToArchive.map(story => ({
          ...story,
          archivedAt: new Date().toISOString(),
          views: story.views || Math.floor(Math.random() * 50) + 5
        }));
        
        const updatedArchivedStories = [...newArchivedStories, ...currentArchivedStories];
        localStorage.setItem('archivedStories', JSON.stringify(updatedArchivedStories));
        
        // Update state
        setArchivedStories(updatedArchivedStories);
        
        console.log(`📚 Archived ${storiesToArchive.length} legacy stories`);
        
        // Dispatch event to notify other components about new archived stories
        if (newArchivedStories.length > 0) {
          const storyArchivedEvent = new CustomEvent('storiesAutoArchived', {
            detail: { stories: newArchivedStories }
          });
          window.dispatchEvent(storyArchivedEvent);
        }
      } else {
        console.log('✅ All stories are already archived (stories are now archived immediately upon posting)');
      }
    } catch (error) {
      console.error('❌ Error checking stories for archiving:', error);
    }
  }, []);

  // Function to manually archive a story (for testing - use sparingly)
  const manuallyArchiveStory = useCallback((storyData) => {
    try {
      // Only allow archiving if it's not demo data
      if (storyData.caption?.includes('Test story') || storyData.caption?.includes('Demo')) {
        console.log('⚠️ Skipping demo story from manual archive');
        return;
      }
      
      const storyToArchive = {
        ...storyData,
        id: storyData.id || `story-${Date.now()}`,
        archivedAt: new Date().toISOString(),
        type: storyData.type || 'image'
      };
      
      const currentArchivedStories = [...archivedStories];
      currentArchivedStories.unshift(storyToArchive);
      
      // Update localStorage
      localStorage.setItem('archivedStories', JSON.stringify(currentArchivedStories));
      
      // Update state
      setArchivedStories(currentArchivedStories);
      
      console.log('📚 Manually archived story:', storyToArchive.caption || storyToArchive.id);
      
      // Dispatch event to notify other components
      const storyArchivedEvent = new CustomEvent('storyArchived', {
        detail: { story: storyToArchive }
      });
      window.dispatchEvent(storyArchivedEvent);
      
    } catch (error) {
      console.error('❌ Error manually archiving story:', error);
    }
  }, [archivedStories]);

  // Function to increment story views when viewed
  const incrementStoryViews = useCallback((storyId) => {
    try {
      // Update archived stories
      const currentArchivedStories = [...archivedStories];
      const storyIndex = currentArchivedStories.findIndex(s => s.id === storyId);
      
      if (storyIndex !== -1) {
        currentArchivedStories[storyIndex].views = (currentArchivedStories[storyIndex].views || 0) + 1;
        setArchivedStories(currentArchivedStories);
        
        // Update localStorage
        localStorage.setItem('archivedStories', JSON.stringify(currentArchivedStories));
        
        console.log(`👁️ Incremented views for story: ${storyId}`);
      }
      
      // Also update allStories if it exists there
      const allStories = JSON.parse(localStorage.getItem('allStories') || '[]');
      const allStoryIndex = allStories.findIndex(s => s.id === storyId);
      
      if (allStoryIndex !== -1) {
        allStories[allStoryIndex].views = (allStories[allStoryIndex].views || 0) + 1;
        localStorage.setItem('allStories', JSON.stringify(allStories));
      }
    } catch (error) {
      console.error('❌ Error incrementing story views:', error);
    }
  }, [archivedStories]);

  // Clean up demo/test data from localStorage - removes all sample stories, posts, and test data
  // This ensures only real user content appears in the archive
  const cleanupDemoData = useCallback(() => {
    try {
      // Check if cleanup has already been done to avoid showing alert every time
      const cleanupDone = localStorage.getItem('demoDataCleanupDone');
      if (cleanupDone === 'true') {
        console.log('🧹 Demo data cleanup already completed, skipping...');
        return;
      }

      // Remove demo stories
      const currentArchivedStories = JSON.parse(localStorage.getItem('archivedStories') || '[]');
      const realArchivedStories = currentArchivedStories.filter(story => 
        !story.id?.startsWith('story-') && 
        !story.id?.startsWith('sample-') && 
        !story.id?.startsWith('test-') &&
        !story.caption?.includes('Test story') &&
        !story.caption?.includes('My morning coffee') &&
        !story.caption?.includes('Beautiful sunset today') &&
        !story.caption?.includes('Weekend vibes') &&
        !story.caption?.includes('Workout done') &&
        !story.caption?.includes('Delicious dinner') &&
        !story.caption?.includes('New book arrived')
      );
      
      // Remove demo posts
      const currentArchivedPosts = JSON.parse(localStorage.getItem('archivedPosts') || '[]');
      const realArchivedPosts = currentArchivedPosts.filter(post => 
        !post.id?.startsWith('archived-') && 
        !post.id?.startsWith('sample-') && 
        !post.id?.startsWith('test-') &&
        !post.post?.caption?.includes('My personal moment') &&
        !post.post?.caption?.includes('Private memory') &&
        !post.post?.caption?.includes('Hidden gem')
      );
      
      const currentSavedPosts = JSON.parse(localStorage.getItem('savedPosts') || '[]');
      const realSavedPosts = currentSavedPosts.filter(post => 
        !post.id?.startsWith('sample-') && 
        !post.id?.startsWith('test-') &&
        !post.post?.caption?.includes('Beautiful sunset view') &&
        !post.post?.caption?.includes('Amazing food photography') &&
        !post.post?.caption?.includes('Travel memories from last summer')
      );
      
      // Update localStorage with only real data
      localStorage.setItem('archivedStories', JSON.stringify(realArchivedStories));
      localStorage.setItem('archivedPosts', JSON.stringify(realArchivedPosts));
      localStorage.setItem('savedPosts', JSON.stringify(realSavedPosts));
      
      // Update state
      setArchivedStories(realArchivedStories);
      setLocalArchivedPosts(realArchivedPosts);
      setLocalSavedPosts(realSavedPosts);
      
      console.log('🧹 Cleaned up demo data:');
      console.log(`📚 Stories: ${currentArchivedStories.length} → ${realArchivedStories.length}`);
      console.log(`📦 Posts: ${currentArchivedPosts.length} → ${realArchivedPosts.length}`);
      console.log(`🎯 Saved: ${currentSavedPosts.length} → ${realSavedPosts.length}`);
      
      // Mark cleanup as done to prevent future alerts
      localStorage.setItem('demoDataCleanupDone', 'true');
      
      // Show success message only once
      alert('✅ Demo data removed successfully! Only real content remains.');
      
    } catch (error) {
      console.error('❌ Error cleaning up demo data:', error);
      alert('❌ Error cleaning up demo data. Check console for details.');
    }
  }, [archivedStories, setLocalArchivedPosts, setLocalSavedPosts]);

  // Activity: load and append helpers (placed before listeners to avoid TDZ)
  const loadActivityDataInitial = useCallback(() => {
    try {
      const liked = JSON.parse(localStorage.getItem('likedPosts') || '[]');
      const commented = JSON.parse(localStorage.getItem('commentedPosts') || '[]');
      console.log('📊 Loaded activity data:', { liked: liked.length, commented: commented.length });
      // Only load real data; do not create demo data
      setLikedPosts(Array.isArray(liked) ? liked : []);
      setCommentedPosts(Array.isArray(commented) ? commented : []);
    } catch (error) {
      console.error('❌ Error loading activity data:', error);
      setLikedPosts([]);
      setCommentedPosts([]);
    }
  }, []);

  const appendLikeActivity = useCallback((activity) => {
    try {
      const current = JSON.parse(localStorage.getItem('likedPosts') || '[]');
      const updated = [activity, ...current].slice(0, 200);
      localStorage.setItem('likedPosts', JSON.stringify(updated));
      setLikedPosts(updated);
    } catch (e) {
      console.error('Failed to add like activity', e);
    }
  }, []);

  const appendCommentActivity = useCallback((activity) => {
    try {
      const current = JSON.parse(localStorage.getItem('commentedPosts') || '[]');
      const updated = [activity, ...current].slice(0, 200);
      localStorage.setItem('commentedPosts', JSON.stringify(updated));
      setCommentedPosts(updated);
    } catch (e) {
      console.error('Failed to add comment activity', e);
    }
  }, []);

  // Listen for save/unsave events
  useEffect(() => {
    const handlePostSaved = (event) => {
      console.log('💾 Post saved event received:', event.detail);
      // Refetch saved posts to update the UI immediately
      if (refetchSavedPosts) {
        refetchSavedPosts().catch(err => console.error('Error refetching saved posts:', err));
      }
      if (refetchSavedVideos) {
        refetchSavedVideos().catch(err => console.error('Error refetching saved videos:', err));
      }
      
      // Also reload local saved posts with a small delay to ensure localStorage is updated
      setTimeout(() => {
        loadLocalSavedPosts();
      }, 100);
    };

    const handlePostUnsaved = (event) => {
      console.log('🗑️ Post unsaved event received:', event.detail);
      // Refetch saved posts to update the UI immediately
      if (refetchSavedPosts) {
        refetchSavedPosts().catch(err => console.error('Error refetching saved posts:', err));
      }
      if (refetchSavedVideos) {
        refetchSavedVideos().catch(err => console.error('Error refetching saved videos:', err));
      }
      
      // Also reload local saved posts
      setTimeout(() => {
        loadLocalSavedPosts();
      }, 100);
    };

    const handleStoryArchived = (event) => {
      console.log('📚 Story archived event received:', event.detail);
      
      // Reload archived stories to include the new one
      setTimeout(() => {
        loadArchivedStories();
      }, 100);
    };

    const handlePostArchived = (event) => {
      console.log('📦 Post archived event received:', event.detail);
      
      // Reload archived posts to include the new one
      setTimeout(() => {
        loadLocalArchivedPosts();
      }, 100);
    };

    // Add event listeners
    window.addEventListener('postSaved', handlePostSaved);
    window.addEventListener('postUnsaved', handlePostUnsaved);
    window.addEventListener('videoSaved', handlePostSaved);
    window.addEventListener('videoUnsaved', handlePostUnsaved);
    window.addEventListener('storyArchived', handleStoryArchived);
    window.addEventListener('postArchived', handlePostArchived);

    // Clean up demo data first
    cleanupDemoData();
    
    // Activity listeners (likes)
    const likeHandlers = {
      postLiked: (e) => appendLikeActivity({
        id: `like-${Date.now()}`,
        type: 'post',
        at: new Date().toISOString(),
        post: e.detail?.post || null,
      }),
      videoLiked: (e) => appendLikeActivity({
        id: `like-${Date.now()}`,
        type: 'video',
        at: new Date().toISOString(),
        video: e.detail?.video || null,
      }),
      reelLiked: (e) => appendLikeActivity({
        id: `like-${Date.now()}`,
        type: 'reel',
        at: new Date().toISOString(),
        reel: e.detail?.reel || null,
      })
    };

    // Activity listeners (comments)
    const commentHandlers = {
      postCommented: (e) => appendCommentActivity({
        id: `comment-${Date.now()}`,
        type: 'post',
        at: new Date().toISOString(),
        post: e.detail?.post || null,
        comment: e.detail?.comment || ''
      }),
      videoCommented: (e) => appendCommentActivity({
        id: `comment-${Date.now()}`,
        type: 'video',
        at: new Date().toISOString(),
        video: e.detail?.video || null,
        comment: e.detail?.comment || ''
      }),
      reelCommented: (e) => appendCommentActivity({
        id: `comment-${Date.now()}`,
        type: 'reel',
        at: new Date().toISOString(),
        reel: e.detail?.reel || null,
        comment: e.detail?.comment || ''
      })
    };

    // Register listeners
    window.addEventListener('postLiked', likeHandlers.postLiked);
    window.addEventListener('videoLiked', likeHandlers.videoLiked);
    window.addEventListener('reelLiked', likeHandlers.reelLiked);
    window.addEventListener('postCommented', commentHandlers.postCommented);
    window.addEventListener('videoCommented', commentHandlers.videoCommented);
    window.addEventListener('reelCommented', commentHandlers.reelCommented);

    // Load initial data
    loadLocalSavedPosts();
    loadLocalArchivedPosts();
    loadArchivedStories();
    loadActivityDataInitial();
    
    // Check for any legacy stories that need archiving (stories are now archived immediately upon posting)
    autoArchiveStories();

    // Cleanup
    return () => {
      window.removeEventListener('postSaved', handlePostSaved);
      window.removeEventListener('postUnsaved', handlePostUnsaved);
      window.removeEventListener('videoSaved', handlePostSaved);
      window.removeEventListener('videoUnsaved', handlePostUnsaved);
      window.removeEventListener('storyArchived', handleStoryArchived);
      window.removeEventListener('postArchived', handlePostArchived);
      window.removeEventListener('postLiked', likeHandlers.postLiked);
      window.removeEventListener('videoLiked', likeHandlers.videoLiked);
      window.removeEventListener('reelLiked', likeHandlers.reelLiked);
      window.removeEventListener('postCommented', commentHandlers.postCommented);
      window.removeEventListener('videoCommented', commentHandlers.videoCommented);
      window.removeEventListener('reelCommented', commentHandlers.reelCommented);
    };
  }, [refetchSavedPosts, refetchSavedVideos, loadLocalSavedPosts, cleanupDemoData, loadActivityDataInitial]);

  // Load activity data from localStorage
  const loadActivityData = useCallback(() => {
    try {
      const liked = JSON.parse(localStorage.getItem('likedPosts') || '[]');
      const commented = JSON.parse(localStorage.getItem('commentedPosts') || '[]');
      
      console.log('📊 Loaded activity data:', { liked: liked.length, commented: commented.length });
      
      // Create sample activity data if none exists (for testing)
      if (liked.length === 0 && commented.length === 0) {
//         const sampleLikedPosts = [
//           {
//             id: 'liked-1',
//             postId: 'liked-1',
//             likedAt: new Date().toISOString(),
//             post: {
//               id: 'liked-1',
//               imageUrl: 'https://picsum.photos/300/300?random=31',
//               caption: 'Amazing sunset! 🌅',
//               createdBy: {
//                 username: 'photographer_pro',
//                 name: 'Pro Photographer',
//                 profileImage: 'https://picsum.photos/50/50?random=31'
//               },
//               createdAt: new Date(Date.now() - 3600000).toISOString(), // 1 hour ago
//               likes: Array.from({ length: 45 }, (_, i) => ({ id: i })),
//               comments: []
//             }
//           },
//           {
//             id: 'liked-2',
//             postId: 'liked-2',
//             likedAt: new Date(Date.now() - 7200000).toISOString(), // 2 hours ago
//             post: {
//               id: 'liked-2',
//               imageUrl: 'https://picsum.photos/300/300?random=32',
//               caption: 'Coffee time ☕ Perfect morning!',
//               createdBy: {
//                 username: 'coffee_lover',
//                 name: 'Coffee Lover',
//                 profileImage: 'https://picsum.photos/50/50?random=32'
//               },
//               createdAt: new Date(Date.now() - 7200000).toISOString(),
//               likes: Array.from({ length: 23 }, (_, i) => ({ id: i })),
//               comments: []
//             }
//           }
//         ];

//         const sampleCommentedPosts = [
//           {
//             id: 'commented-1',
//             postId: 'commented-1',
//             commentedAt: new Date(Date.now() - 1800000).toISOString(), // 30 minutes ago
//             comment: 'This is absolutely beautiful! 😍',
//             post: {
//               id: 'commented-1',
//               imageUrl: 'https://picsum.photos/300/300?random=33',
//               caption: 'Nature at its finest 🌿',
//               createdBy: {
//                 username: 'nature_explorer',
//                 name: 'Nature Explorer',
//                 profileImage: 'https://picsum.photos/50/50?random=33'
//               },
//               createdAt: new Date(Date.now() - 1800000).toISOString(),
//               likes: Array.from({ length: 67 }, (_, i) => ({ id: i })),
//               comments: Array.from({ length: 12 }, (_, i) => ({ id: i }))
//             }
//           },
//           {
//             id: 'commented-2',
//             postId: 'commented-2',
//             commentedAt: new Date(Date.now() - 5400000).toISOString(), // 1.5 hours ago
//             comment: 'Great shot! What camera did you use?',
//             post: {
//               id: 'commented-2',
//               imageUrl: 'https://picsum.photos/300/300?random=34',
//               caption: 'Street photography session 📸',
//               createdBy: {
//                 username: 'street_artist',
//                 name: 'Street Artist',
//                 profileImage: 'https://picsum.photos/50/50?random=34'
//               },
//               createdAt: new Date(Date.now() - 5400000).toISOString(),
//               likes: Array.from({ length: 89 }, (_, i) => ({ id: i })),
//               comments: Array.from({ length: 8 }, (_, i) => ({ id: i }))
//             }
//           }
//         ];

//         localStorage.setItem('likedPosts', JSON.stringify(sampleLikedPosts));
//         localStorage.setItem('commentedPosts', JSON.stringify(sampleCommentedPosts));
//         console.log('📊 Created sample activity data for testing');
//         setLikedPosts(sampleLikedPosts);
//         setCommentedPosts(sampleCommentedPosts);
//       } else {
//         // Validate and filter loaded data
//         const validLiked = liked.filter(item => {
//           if (!item || !item.post) {
//             console.warn('Invalid liked post data:', item);
//             return false;
//           }
//           return true;
//         });
        
//         const validCommented = commented.filter(item => {
//           if (!item || !item.post) {
//             console.warn('Invalid commented post data:', item);
//             return false;
//           }
//           return true;
//         });
        
//         setLikedPosts(validLiked);
//         setCommentedPosts(validCommented);
        
//         console.log('📊 Loaded valid activity data:', { 
//           liked: validLiked.length, 
//           commented: validCommented.length 
//         });
      }
    } catch (error) {
      console.error('❌ Error loading activity data:', error);
      setLikedPosts([]);
      setCommentedPosts([]);
    }
  }, []);

  // Helpers to append and persist activity
  const addLikeActivity = useCallback((activity) => {
    try {
      const current = JSON.parse(localStorage.getItem('likedPosts') || '[]');
      const updated = [activity, ...current].slice(0, 200);
      localStorage.setItem('likedPosts', JSON.stringify(updated));
      setLikedPosts(updated);
    } catch (e) {
      console.error('Failed to add like activity', e);
    }
  }, []);

  const addCommentActivity = useCallback((activity) => {
    try {
      const current = JSON.parse(localStorage.getItem('commentedPosts') || '[]');
      const updated = [activity, ...current].slice(0, 200);
      localStorage.setItem('commentedPosts', JSON.stringify(updated));
      setCommentedPosts(updated);
    } catch (e) {
      console.error('Failed to add comment activity', e);
    }
  }, []);

//   // Functions to track activity
//   const trackLike = useCallback((post) => {
//     const likeActivity = {
//       id: `liked-${post.id}-${Date.now()}`,
//       postId: post.id,
//       likedAt: new Date().toISOString(),
//       post: post
//     };
    
//     const updatedLikes = [likeActivity, ...likedPosts];
//     setLikedPosts(updatedLikes);
//     localStorage.setItem('likedPosts', JSON.stringify(updatedLikes));
//     console.log('❤️ Tracked like activity:', likeActivity);
//   }, [likedPosts]);

//   const trackComment = useCallback((post, comment) => {
//     const commentActivity = {
//       id: `commented-${post.id}-${Date.now()}`,
//       postId: post.id,
//       commentedAt: new Date().toISOString(),
//       comment: comment,
//       post: post
//     };
    
//     const updatedComments = [commentActivity, ...commentedPosts];
//     setCommentedPosts(updatedComments);
//     localStorage.setItem('commentedPosts', JSON.stringify(updatedComments));
//     console.log('💬 Tracked comment activity:', commentActivity);
//   }, [commentedPosts]);

//   // Load activity data on component mount
//   useEffect(() => {
//     loadActivityData();
//   }, [loadActivityData]);

  // Time management functions
  const formatTime = (seconds) => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    return `${hours.toString().padStart(2, '0')}:${minutes
      .toString()
      .padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  // Time tracking display helpers and data
  const [sessionCount, setSessionCount] = React.useState(0);
  const [last7Days, setLast7Days] = React.useState([]);
  const [timePrefs, setTimePrefs] = React.useState({
    breakReminderMinutes: 0,
    dailyLimitMinutes: 0,
    muteNotifications: false,
  });

  // Load/save user time management preferences
  React.useEffect(() => {
    try {
      const raw = localStorage.getItem('timeMgmtPrefs');
      if (raw) {
        const parsed = JSON.parse(raw);
        setTimePrefs(prev => ({ ...prev, ...parsed }));
      }
    } catch {}
  }, []);

  const updateTimePrefs = (patch) => {
    setTimePrefs(prev => {
      const next = { ...prev, ...patch };
      try { localStorage.setItem('timeMgmtPrefs', JSON.stringify(next)); } catch {}
      return next;
    });
  };

  const loadTimeData = React.useCallback(() => {
    try {
      const raw = localStorage.getItem('timeTracking');
      const tracking = raw ? JSON.parse(raw) : {};
      const todayKey = new Date().toDateString();
      const weekStart = new Date();
      weekStart.setHours(0, 0, 0, 0);
      weekStart.setDate(weekStart.getDate() - weekStart.getDay());
      const weekKey = weekStart.toDateString();

      setDailyTimeSpent((tracking.dailyStats && tracking.dailyStats[todayKey]) || 0);
      setWeeklyTimeSpent((tracking.weeklyStats && tracking.weeklyStats[weekKey]) || 0);
      setTotalTimeSpent(tracking.totalSeconds || 0);
      setSessionCount(tracking.sessionCount || 0);

      const savedStart = localStorage.getItem('sessionStartTime');
      setSessionStartTime(savedStart ? parseInt(savedStart, 10) : null);

      const yesterday = new Date();
      yesterday.setDate(yesterday.getDate() - 1);
      const yesterdayKey = yesterday.toDateString();
      const yesterdayTime = (tracking.dailyStats && tracking.dailyStats[yesterdayKey]) || 0;

      const lastWeekStart = new Date(weekStart);
      lastWeekStart.setDate(lastWeekStart.getDate() - 7);
      const lastWeekKey = lastWeekStart.toDateString();
      const lastWeekTime = (tracking.weeklyStats && tracking.weeklyStats[lastWeekKey]) || 0;

      let totalLast7Days = 0;
      let daysWithData = 0;
      const series = [];
      for (let i = 6; i >= 0; i--) {
        const d = new Date();
        d.setDate(d.getDate() - i);
        const k = d.toDateString();
        const v = (tracking.dailyStats && tracking.dailyStats[k]) || 0;
        if (v > 0) {
          totalLast7Days += v;
          daysWithData++;
        }
        const dayNames = ['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];
        const label = i === 0 ? 'Today' : dayNames[d.getDay()];
        series.push({ label, seconds: v });
      }
      const average = daysWithData > 0 ? Math.floor(totalLast7Days / daysWithData) : 0;

      setTimeStats({
        today: (tracking.dailyStats && tracking.dailyStats[todayKey]) || 0,
        yesterday: yesterdayTime,
        thisWeek: (tracking.weeklyStats && tracking.weeklyStats[weekKey]) || 0,
        lastWeek: lastWeekTime,
        average
      });
      setLast7Days(series);
    } catch {}
  }, []);

  useEffect(() => {
    loadTimeData();
    const id = setInterval(loadTimeData, 1000);
    return () => clearInterval(id);
  }, [loadTimeData]);

//   const loadTimeData = useCallback(() => {
//     try {
//       const today = new Date().toDateString();
//       const timeData = JSON.parse(localStorage.getItem('timeTracking') || '{}');
      
//       // Initialize time data structure if it doesn't exist
//       if (!timeData.sessions) {
//         timeData.sessions = [];
//         timeData.dailyStats = {};
//         timeData.weeklyStats = {};
//       }
      
//       // Calculate today's time
//       const todayTime = timeData.dailyStats[today] || 0;
//       setDailyTimeSpent(todayTime);
      
//       // Calculate this week's time
//       const thisWeekStart = new Date();
//       thisWeekStart.setDate(thisWeekStart.getDate() - thisWeekStart.getDay());
//       const thisWeekKey = thisWeekStart.toDateString();
//       const thisWeekTime = timeData.weeklyStats[thisWeekKey] || 0;
//       setWeeklyTimeSpent(thisWeekTime);
      
//       // Calculate statistics
//       const yesterday = new Date();
//       yesterday.setDate(yesterday.getDate() - 1);
//       const yesterdayTime = timeData.dailyStats[yesterday.toDateString()] || 0;
      
//       const lastWeekStart = new Date(thisWeekStart);
//       lastWeekStart.setDate(lastWeekStart.getDate() - 7);
//       const lastWeekKey = lastWeekStart.toDateString();
//       const lastWeekTime = timeData.weeklyStats[lastWeekKey] || 0;
      
//       // Calculate average daily time (last 7 days)
//       let totalLast7Days = 0;
//       let daysWithData = 0;
//       for (let i = 0; i < 7; i++) {
//         const date = new Date();
//         date.setDate(date.getDate() - i);
//         const dayTime = timeData.dailyStats[date.toDateString()] || 0;
//         if (dayTime > 0) {
//           totalLast7Days += dayTime;
//           daysWithData++;
//         }
//       }
//       const averageTime = daysWithData > 0 ? Math.floor(totalLast7Days / daysWithData) : 0;
      
//       setTimeStats({
//         today: todayTime,
//         yesterday: yesterdayTime,
//         thisWeek: thisWeekTime,
//         lastWeek: lastWeekTime,
//         average: averageTime
//       });
      
//       console.log('⏰ Loaded time tracking data:', {
//         today: formatTime(todayTime),
//         thisWeek: formatTime(thisWeekTime),
//         average: formatTime(averageTime)
//       });
      
//     } catch (error) {
//       console.error('❌ Error loading time data:', error);
//     }
//   }, []);

//   const startTimeTracking = useCallback(() => {
//     const now = Date.now();
//     setSessionStartTime(now);
//     localStorage.setItem('sessionStartTime', now.toString());
//     console.log('⏰ Started time tracking session');
//   }, []);

//   const updateTimeTracking = useCallback(() => {
//     if (!sessionStartTime) return;
    
//     const now = Date.now();
//     const sessionDuration = Math.floor((now - sessionStartTime) / 1000); // in seconds
//     const today = new Date().toDateString();
    
//     try {
//       const timeData = JSON.parse(localStorage.getItem('timeTracking') || '{}');
      
//       // Initialize if needed
//       if (!timeData.sessions) timeData.sessions = [];
//       if (!timeData.dailyStats) timeData.dailyStats = {};
//       if (!timeData.weeklyStats) timeData.weeklyStats = {};
      
//       // Update daily stats
//       timeData.dailyStats[today] = (timeData.dailyStats[today] || 0) + sessionDuration;
      
//       // Update weekly stats
//       const thisWeekStart = new Date();
//       thisWeekStart.setDate(thisWeekStart.getDate() - thisWeekStart.getDay());
//       const thisWeekKey = thisWeekStart.toDateString();
//       timeData.weeklyStats[thisWeekKey] = (timeData.weeklyStats[thisWeekKey] || 0) + sessionDuration;
      
//       // Add session record
//       timeData.sessions.push({
//         date: today,
//         startTime: sessionStartTime,
//         endTime: now,
//         duration: sessionDuration
//       });
      
//       // Keep only last 30 sessions to prevent storage bloat
//       if (timeData.sessions.length > 30) {
//         timeData.sessions = timeData.sessions.slice(-30);
//       }
      
//       localStorage.setItem('timeTracking', JSON.stringify(timeData));
      
//       // Update state
//       setDailyTimeSpent(timeData.dailyStats[today]);
//       setWeeklyTimeSpent(timeData.weeklyStats[thisWeekKey]);
      
//       console.log(`⏰ Updated time tracking: +${formatTime(sessionDuration)} (Total today: ${formatTime(timeData.dailyStats[today])})`);
      
//     } catch (error) {
//       console.error('❌ Error updating time tracking:', error);
//     }
//   }, [sessionStartTime]);

//   const stopTimeTracking = useCallback(() => {
//     if (sessionStartTime) {
//       updateTimeTracking();
//       setSessionStartTime(null);
//       localStorage.removeItem('sessionStartTime');
//       console.log('⏰ Stopped time tracking session');
//     }
//   }, [sessionStartTime, updateTimeTracking]);

//   // Initialize time tracking on component mount
//   useEffect(() => {
//     loadTimeData();
    
//     // Check if there's an existing session
//     const savedSessionStart = localStorage.getItem('sessionStartTime');
//     if (savedSessionStart) {
//       setSessionStartTime(parseInt(savedSessionStart));
//     } else {
//       startTimeTracking();
//     }
    
//     // Update time every 30 seconds
//     const interval = setInterval(() => {
//       if (sessionStartTime) {
//         updateTimeTracking();
//         loadTimeData(); // Refresh stats
//       }
//     }, 30000);
    
//     // Handle page visibility change
//     const handleVisibilityChange = () => {
//       if (document.hidden) {
//         stopTimeTracking();
//       } else {
//         startTimeTracking();
//       }
//     };
    
//     document.addEventListener('visibilitychange', handleVisibilityChange);
    
//     // Handle page unload
//     const handleBeforeUnload = () => {
//       stopTimeTracking();
//     };
    
//     window.addEventListener('beforeunload', handleBeforeUnload);
    
//     return () => {
//       clearInterval(interval);
//       document.removeEventListener('visibilitychange', handleVisibilityChange);
//       window.removeEventListener('beforeunload', handleBeforeUnload);
//       stopTimeTracking();
//     };
//   }, [loadTimeData, startTimeTracking, stopTimeTracking, sessionStartTime, updateTimeTracking]);

//   // Hide Story functions
//   const loadHiddenUsers = useCallback(() => {
//     try {
//       const hidden = JSON.parse(localStorage.getItem('hiddenFromStory') || '[]');
//       setHiddenFromStory(hidden);
//       console.log('👁️ Loaded hidden users:', hidden.length);
//     } catch (error) {
//       console.error('❌ Error loading hidden users:', error);
//       setHiddenFromStory([]);
//     }
//   }, []);

//   const loadAllUsers = useCallback(() => {
//     // Prevent multiple loads and flickering
//     if (usersLoaded && allUsers.length > 0) {
//       return;
//     }

//     try {
//       // Use real users from database if available
//       const realUsers = allUsersData?.users || [];
      
//       console.log('🔍 Processing users data:');
//       console.log('- Real users from DB:', realUsers.length);
//       console.log('- Current user:', user);
//       console.log('- Users already loaded:', usersLoaded);
      
//       if (realUsers.length === 0 && !usersLoading) {
//         console.log('⚠️ No real users found, using fallback sample users');
//         // Fallback to sample users if no real users
//         const sampleUsers = [
//           {
//             id: 'user1',
//             username: 'john_doe',
//             name: 'John Doe',
//             profileImage: 'https://picsum.photos/50/50?random=101',
//             isOnline: false,
//             isFollowing: true
//           },
//           {
//             id: 'user2',
//             username: 'jane_smith',
//             name: 'Jane Smith',
//             profileImage: 'https://picsum.photos/50/50?random=102',
//             isOnline: true,
//             isFollowing: false
//           },
//           {
//             id: 'user3',
//             username: 'sameer_friend',
//             name: 'Rahul Sharma',
//             profileImage: 'https://picsum.photos/50/50?random=103',
//             isOnline: false,
//             isFollowing: true
//           },
//           {
//             id: 'user4',
//             username: 'priya_singh',
//             name: 'Priya Singh',
//             profileImage: 'https://picsum.photos/50/50?random=104',
//             isOnline: true,
//             isFollowing: true
//           },
//           {
//             id: 'user5',
//             username: 'amit_kumar',
//             name: 'Amit Kumar',
//             profileImage: 'https://picsum.photos/50/50?random=105',
//             isOnline: false,
//             isFollowing: false
//           }
//         ];
//         setAllUsers(sampleUsers);
//         setUsersLoaded(true);
//         return;
//       }
      
//       if (realUsers.length > 0) {
//         // Filter out current user from real users
//         const filteredUsers = realUsers.filter(dbUser => {
//           // Don't show current user in the list
//           if (user && (dbUser.id === user.id || dbUser.username === user.username)) {
//             console.log('🚫 Filtered out current user:', dbUser.username, '(ID:', dbUser.id, ')');
//             return false;
//           }
//           return true;
//         });
        
//         // Add stable isFollowing property (using user ID hash for consistency)
//         const usersWithFollowingStatus = filteredUsers.map(dbUser => ({
//           ...dbUser,
//           isFollowing: (dbUser.id.length % 3) !== 0 // Stable pseudo-random based on ID
//         }));
        
//         setAllUsers(usersWithFollowingStatus);
//         setUsersLoaded(true);
//         console.log('👥 Loaded real users (excluding current user):', usersWithFollowingStatus.length);
//         console.log('👤 Current user info:', { id: user?.id, username: user?.username, name: user?.name });
//         console.log('📋 Real users list:', usersWithFollowingStatus.map(u => ({ 
//           id: u.id, 
//           username: u.username, 
//           name: u.name,
//           isOnline: u.isOnline 
//         })));
//       }
      
//     } catch (error) {
//       console.error('❌ Error loading users:', error);
//       setAllUsers([]);
//       setUsersLoaded(true);
//     }
//   }, [allUsersData, user, usersLoaded, allUsers.length, usersLoading]);

//   const hideUserFromStory = useCallback((userId) => {
//     // Prevent hiding story from yourself
//     if (user && (userId === user.id || userId === user.username)) {
//       console.warn('❌ Cannot hide story from yourself');
//       window.alert('You cannot hide your story from yourself!');
//       return;
//     }
    
//     const updatedHidden = [...hiddenFromStory, userId];
//     setHiddenFromStory(updatedHidden);
//     localStorage.setItem('hiddenFromStory', JSON.stringify(updatedHidden));
//     console.log('👁️‍🗨️ Hidden user from story:', userId);
//   }, [hiddenFromStory, user]);

//   const unhideUserFromStory = useCallback((userId) => {
//     const updatedHidden = hiddenFromStory.filter(id => id !== userId);
//     setHiddenFromStory(updatedHidden);
//     localStorage.setItem('hiddenFromStory', JSON.stringify(updatedHidden));
//     console.log('👁️ Unhidden user from story:', userId);
//   }, [hiddenFromStory]);

//   const isUserHidden = useCallback((userId) => {
//     return hiddenFromStory.includes(userId);
//   }, [hiddenFromStory]);

//   // Unarchive post function
//   const unarchivePost = useCallback((postId) => {
//     try {
//       // Find the post in archived posts
//       const postToUnarchive = localArchivedPosts.find(archivedPost => 
//         archivedPost.id === postId || archivedPost.postId === postId
//       );
      
//       if (!postToUnarchive) {
//         console.error('❌ Post not found in archived posts');
//         return;
//       }

//       // Remove from archived posts
//       const updatedArchivedPosts = localArchivedPosts.filter(archivedPost => 
//         archivedPost.id !== postId && archivedPost.postId !== postId
//       );
      
//       // Add back to regular posts (you can modify this based on your posts structure)
//       const unArchivedPost = {
//         ...postToUnarchive.post,
//         isArchived: false,
//         unarchivedAt: new Date().toISOString()
//       };

//       // Update localStorage
//       localStorage.setItem('archivedPosts', JSON.stringify(updatedArchivedPosts));
      
//       // Add to regular posts if you have a posts array
//       const existingPosts = JSON.parse(localStorage.getItem('userPosts') || '[]');
//       const updatedPosts = [unArchivedPost, ...existingPosts];
//       localStorage.setItem('userPosts', JSON.stringify(updatedPosts));

//       // Update state
//       setLocalArchivedPosts(updatedArchivedPosts);
      
//       // Dispatch event to notify profile page
//       const postUnarchivedEvent = new CustomEvent('postUnarchived', {
//         detail: { 
//           postId: postToUnarchive.post.id || postToUnarchive.postId,
//           post: unArchivedPost
//         }
//       });
//       window.dispatchEvent(postUnarchivedEvent);
      
//       console.log('✅ Post unarchived successfully:', postToUnarchive.post.caption);
//       console.log('📡 Dispatched postUnarchived event for profile page');
      
//       window.alert(`Post "${postToUnarchive.post.caption.substring(0, 30)}..." has been moved back to your profile!`);
      
//       // Close modal if open
//       setShowArchivedPostModal(false);
//       setSelectedArchivedPost(null);
      
//     } catch (error) {
//       console.error('❌ Error unarchiving post:', error);
//       window.alert('Failed to unarchive post. Please try again.');
//     }
//   }, [localArchivedPosts]);

//   // Activity interaction handlers
//   const handleActivityLike = useCallback(async (post) => {
//     if (!user?.id || !post) return;
    
//     try {
//       // Check if it's a video/reel or regular post
//       const isVideo = post.videoUrl || post.title;
      
//       if (isVideo) {
//         await likeVideo({
//           variables: {
//             videoId: post.id
//           }
//         });
//         console.log('❤️ Liked video from activity:', post.id);
//       } else {
//         await likePost({
//           variables: {
//             postId: post.id
//           }
//         });
//         console.log('❤️ Liked post from activity:', post.id);
//       }
      
//       // Track the like activity
//       trackLike(post);
      
//     } catch (error) {
//       console.error('❌ Error liking from activity:', error);
//     }
//   }, [user, likePost, likeVideo, trackLike]);

//   const handleActivityComment = useCallback(async (post, postKey) => {
//     if (!user?.id || !post) return;
    
//     const commentText = commentInputs[postKey];
//     if (!commentText?.trim()) return;
    
//     try {
//       // Check if it's a video/reel or regular post
//       const isVideo = post.videoUrl || post.title;
      
//       if (isVideo) {
//         await commentOnVideo({
//           variables: {
//             videoId: post.id,
//             text: commentText.trim()
//           }
//         });
//         console.log('💬 Commented on video from activity:', post.id, commentText);
//       } else {
//         await commentPost({
//           variables: {
//             postId: post.id,
//             text: commentText.trim()
//           }
//         });
//         console.log('💬 Commented on post from activity:', post.id, commentText);
//       }
      
//       // Track the comment activity
//       trackComment(post, commentText.trim());
      
//       // Clear comment input and hide it
//       setCommentInputs(prev => ({ ...prev, [postKey]: '' }));
//       setShowCommentInput(prev => ({ ...prev, [postKey]: false }));
      
//     } catch (error) {
//       console.error('❌ Error commenting from activity:', error);
//     }
//   }, [user, commentPost, commentOnVideo, commentInputs, trackComment]);



//   // Load hide story data on component mount and when users data changes
//   useEffect(() => {
//     loadHiddenUsers();
//   }, [loadHiddenUsers]);

//   useEffect(() => {
//     // Only load users when data is available and not already loaded
//     if (allUsersData && !usersLoaded) {
//       loadAllUsers();
//     }
//   }, [allUsersData, usersLoaded, loadAllUsers]);

//   // Render Saved Section
//   const renderSavedSection = () => {
//     // Combine backend and local saved posts
//     const backendSavedPosts = savedPostsData?.getSavedPosts || [];
//     const backendSavedVideos = savedVideosData?.getSavedVideos || [];
    
//     // Debug logging
//     console.log('🔍 Debug Saved Posts:');
//     console.log('- Backend saved posts:', backendSavedPosts.length);
//     console.log('- Backend saved videos:', backendSavedVideos.length);
//     console.log('- Local saved posts:', localSavedPosts.length);
//     console.log('- Local saved videos:', localSavedVideos.length);
//     console.log('- Local saved posts data:', localSavedPosts);
    
//     // Use backend data if available, otherwise use local data
//     const allSavedPosts = backendSavedPosts.length > 0 ? backendSavedPosts : localSavedPosts;
//     const allSavedVideos = backendSavedVideos.length > 0 ? backendSavedVideos : localSavedVideos;
    
//     // Filter based on selected tab
//     let displayItems = [];
//     if (savedTab === 'all') {
//       displayItems = [...allSavedPosts, ...allSavedVideos].sort((a, b) => 
//         new Date(b.savedAt || b.createdAt) - new Date(a.savedAt || a.createdAt)
//       );
//     } else if (savedTab === 'posts') {
//       // Only show posts that are not videos (photos only)
//       displayItems = allSavedPosts.filter(item => !item.post?.videoUrl && !item.post?.isVideo);
//     } else if (savedTab === 'reels') {
//       // Show all saved videos as reels
//       displayItems = allSavedVideos;
//     }

//     const isLoading = savedPostsLoading || savedVideosLoading;

//     return (
//       <div className="min-h-screen bg-white">
//         {/* Header */}
//         <div className="sticky top-0 bg-white border-b border-gray-200 z-10">
//           <div className="flex items-center justify-between p-4">
//             <div className="flex items-center space-x-3">
//               <button
//                 onClick={() => setActiveSection(null)}
//                 className="p-2 hover:bg-gray-100 rounded-full transition-colors"
//               >
//                 <ArrowLeftIcon className="w-5 h-5 text-gray-600" />
//               </button>
//               <div>
//                 <h1 className="text-xl font-semibold text-gray-900">Saved</h1>
//                 <p className="text-sm text-gray-500">
//                   {displayItems.length} {displayItems.length === 1 ? 'item' : 'items'}
//                 </p>
//               </div>
//             </div>
//           </div>

//           {/* Tabs */}
//           <div className="flex border-b border-gray-200">
//             {[
//               { id: 'all', label: 'All', count: allSavedPosts.length + allSavedVideos.length },
//               { id: 'posts', label: 'Posts', count: allSavedPosts.filter(item => !item.post?.videoUrl && !item.post?.isVideo).length },
//               { id: 'reels', label: 'Reels', count: allSavedVideos.length }
//             ].map((tab) => (
//               <button
//                 key={tab.id}
//                 onClick={() => setSavedTab(tab.id)}
//                 className={`flex-1 py-3 px-4 text-sm font-medium border-b-2 transition-colors ${
//                   savedTab === tab.id
//                     ? 'border-blue-500 text-blue-600'
//                     : 'border-transparent text-gray-500 hover:text-gray-700'
//                 }`}
//               >
//                 {tab.label} ({tab.count})
//               </button>
//             ))}
//           </div>
//         </div>

//         {/* Debug Info */}
//         <div className="p-4 bg-gray-50 border-b">
//           <div className="text-xs text-gray-600">
//             <p>Backend Posts: {backendSavedPosts.length} | Backend Videos: {backendSavedVideos.length}</p>
//             <p>Local Posts: {localSavedPosts.length} | Local Videos: {localSavedVideos.length}</p>
//             <p>Display Items: {displayItems.length} | Active Tab: {savedTab}</p>
//             <p>Photos Only: {allSavedPosts.filter(item => !item.post?.videoUrl && !item.post?.isVideo).length} | Reels: {allSavedVideos.length}</p>
//             <button
//               onClick={() => {
//                 console.log('🔍 Debug localStorage:');
//                 console.log('savedPosts:', JSON.parse(localStorage.getItem('savedPosts') || '[]'));
//                 console.log('savedVideos:', JSON.parse(localStorage.getItem('savedVideos') || '[]'));
//                 loadLocalSavedPosts();
//               }}
//               className="mt-1 px-2 py-1 bg-blue-100 text-blue-800 rounded text-xs"
//             >
//               🔍 Debug localStorage
//             </button>
//           </div>
//         </div>

//         {/* Content */}
//         <div className="p-4">
//           {isLoading ? (
//             <div className="flex justify-center items-center py-12">
//               <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"></div>
//             </div>
//           ) : displayItems.length > 0 ? (
//             <div className="grid grid-cols-3 gap-1">
//               {displayItems.map((item, index) => {
//                 const isVideo = item.video || item.post?.isVideo || item.post?.videoUrl;
//                 const imageUrl = item.post?.imageUrl || item.video?.thumbnailUrl || item.imageUrl;
//                 const videoUrl = item.post?.videoUrl || item.video?.videoUrl || item.videoUrl;
                
//                 return (
//                   <div
//                     key={item.id || index}
//                     className="aspect-square relative cursor-pointer group"
//                     onClick={() => {
//                       // ✅ FIXED: Flatten the data structure for modal
//                       const postData = item.post || item.video || item;
//                       setSelectedSavedPost(postData);
//                       setCurrentPostIndex(index);
//                       setCurrentPostsList(displayItems.map(displayItem => displayItem.post || displayItem.video || displayItem));
//                     }}
//                   >
//                     {isVideo ? (
//                       <div className="relative w-full h-full">
//                         <video
//                           src={videoUrl}
//                           className="w-full h-full object-cover rounded-lg"
//                           muted
//                         />
//                         <div className="absolute inset-0 bg-black bg-opacity-20 group-hover:bg-opacity-30 transition-all rounded-lg" />
//                         <VideoCameraIcon className="absolute top-2 right-2 w-5 h-5 text-white" />
//                       </div>
//                     ) : (
//                       <div className="relative w-full h-full">
//                         <img
//                           src={imageUrl || 'https://via.placeholder.com/300'}
//                           alt="Saved post"
//                           className="w-full h-full object-cover rounded-lg"
//                           onError={(e) => {
//                             e.target.src = 'https://via.placeholder.com/300?text=Image+Not+Found';
//                           }}
//                         />
//                         <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-20 transition-all rounded-lg" />
//                       </div>
//                     )}
                    
//                     {/* Saved indicator */}
//                     <div className="absolute bottom-2 right-2">
//                       <BookmarkIcon className="w-4 h-4 text-white fill-current" />
//                     </div>
//                   </div>
//                 );
//               })}
//             </div>
//           ) : (
//             <div className="text-center py-12">
//               <BookmarkIcon className="w-16 h-16 text-gray-300 mx-auto mb-4" />
//               <h3 className="text-lg font-medium text-gray-900 mb-2">No saved items</h3>
//               <p className="text-gray-500">
//                 {savedTab === 'all' ? 'Posts and videos you save will appear here' :
//                  savedTab === 'posts' ? 'Saved posts will appear here' :
//                  'Saved videos will appear here'}
//               </p>
//               <p className="text-gray-400 text-sm mt-2">
//                 Tap the bookmark icon on any post or video to save it
//               </p>
//             </div>
//           )}
//         </div>

//         {/* Saved Post Modal */}
//         {selectedSavedPost && (
//           <SavedPostModal
//             post={selectedSavedPost}
//             isOpen={!!selectedSavedPost}
//             onClose={() => {
//               setSelectedSavedPost(null);
//               setCurrentPostIndex(0);
//               setCurrentPostsList([]);
//             }}
//             currentIndex={currentPostIndex}
//             posts={currentPostsList}
//             onNavigate={(newIndex) => {
//               setCurrentPostIndex(newIndex);
//               setSelectedSavedPost(currentPostsList[newIndex]);
//             }}
//           />
//         )}
//       </div>
//     );
//   };

//   // Render Archive Section
//   const renderArchiveSection = () => {
//     // Combine backend and local archived posts
//     const backendArchivedPosts = archivedPostsData?.getArchivedPosts || [];
    
//     // Debug logging
//     console.log('📦 Debug Archived Posts:');
//     console.log('- Backend archived posts:', backendArchivedPosts.length);
//     console.log('- Local archived posts:', localArchivedPosts.length);
//     console.log('- Local archived posts data:', localArchivedPosts);
    
//     // Use backend data if available, otherwise use local data
//     const allArchivedPosts = backendArchivedPosts.length > 0 ? backendArchivedPosts : localArchivedPosts;
    
//     const isLoading = archivedPostsQueryLoading || archivedPostsLoading;

//     return (
//       <div className="min-h-screen bg-white">
//         {/* Header */}
//         <div className="sticky top-0 bg-white border-b border-gray-200 z-10">
//           <div className="flex items-center justify-between p-4">
//             <div className="flex items-center space-x-3">
//               <button
//                 onClick={() => setActiveSection(null)}
//                 className="p-2 hover:bg-gray-100 rounded-full transition-colors"
//               >
//                 <ArrowLeftIcon className="w-5 h-5 text-gray-600" />
//               </button>
//               <div>
//                 <h1 className="text-xl font-semibold text-gray-900">Archive</h1>
//                 <p className="text-sm text-gray-500">
//                   {archivedStories.length} stories • {allArchivedPosts.length} {allArchivedPosts.length === 1 ? 'post' : 'posts'}
//                 </p>
//               </div>
//             </div>
//           </div>
//         </div>

//         {/* Content */}
//         <div className="p-4">
//           {/* Stories Section */}
//           {archivedStories.length > 0 && (
//             <div className="mb-6">
//               <div className="flex items-center justify-between mb-3">
//                 <h2 className="text-lg font-semibold text-gray-900">Stories</h2>
//                 <button
//                   onClick={() => setShowStoryArchive(true)}
//                   className="text-sm text-purple-600 hover:text-purple-700 font-medium"
//                 >
//                   View All ({archivedStories.length})
//                 </button>
//               </div>
              
//               {/* Stories Grid - Smaller boxes */}
//               <div className="grid grid-cols-6 gap-1 mb-4">
//                 {archivedStories.slice(0, 6).map((story, index) => (
//                   <div
//                     key={story.id}
//                     className="aspect-[3/4] relative cursor-pointer group"
//                     onClick={() => {
//                       setSelectedStory(story);
//                       setShowStoryViewer(true);
//                     }}
//                   >
//                     <img
//                       src={story.imageUrl}
//                       alt={story.caption || 'Story'}
//                       className="w-full h-full object-cover rounded-lg"
//                       onError={(e) => {
//                         e.target.src = 'https://via.placeholder.com/150x200?text=Story';
//                       }}
//                     />
//                     <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-20 transition-all rounded-lg" />
                    
//                     {/* Story indicator */}
//                     <div className="absolute bottom-1 right-1">
//                       <ClockIcon className="w-3 h-3 text-white fill-current" />
//                     </div>
                    
//                     {/* Date */}
//                     <div className="absolute top-1 left-1 bg-black bg-opacity-50 rounded px-1 py-0.5">
//                       <p className="text-xs text-white">
//                         {new Date(story.createdAt).toLocaleDateString('en-US', {
//                           month: 'short',
//                           day: 'numeric'
//                         })}
//                       </p>
//                     </div>
//                   </div>
//                 ))}
//               </div>
              
//               {/* Divider */}
//               <div className="border-b border-gray-200 mb-4"></div>
//             </div>
//           )}

//           {/* Posts Section */}
//           <div>
//             <div className="flex items-center justify-between mb-3">
//               <h2 className="text-lg font-semibold text-gray-900">Posts</h2>
//               {allArchivedPosts.length > 0 && (
//                 <button
//                   onClick={() => {
//                     if (window.confirm(`Are you sure you want to move all ${allArchivedPosts.length} archived posts back to your profile? They will be visible to your followers again.`)) {
//                       // Process all posts
//                       let processedCount = 0;
//                       const totalPosts = allArchivedPosts.length;
                      
//                       allArchivedPosts.forEach((post, index) => {
//                         setTimeout(() => {
//                           unarchivePost(post.id || post.postId);
//                           processedCount++;
                          
//                           // Show progress
//                           if (processedCount === totalPosts) {
//                             console.log(`✅ Bulk unarchive completed: ${totalPosts} posts moved to profile`);
//                             window.alert(`All ${totalPosts} posts have been moved back to your profile!`);
//                           }
//                         }, index * 100); // Small delay between each post to prevent overwhelming
//                       });
//                     }
//                   }}
//                   className="flex items-center space-x-1 px-3 py-1.5 bg-green-50 text-green-700 hover:bg-green-100 rounded-lg transition-colors text-sm"
//                 >
//                   <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
//                     <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16l-4-4m0 0l4-4m-4 4h18" />
//                   </svg>
//                   <span>Unarchive All</span>
//                 </button>
//               )}
//             </div>
            
//             {isLoading ? (
//               <div className="flex justify-center items-center py-12">
//                 <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-purple-500"></div>
//               </div>
//             ) : allArchivedPosts.length > 0 ? (
//               <div className="grid grid-cols-3 gap-1">
//                 {allArchivedPosts.map((item, index) => {
//                 const isVideo = item.post?.isVideo || item.post?.videoUrl;
//                 const imageUrl = item.post?.imageUrl || item.imageUrl;
//                 const videoUrl = item.post?.videoUrl || item.videoUrl;
                
//                 return (
//                   <div
//                     key={item.id || index}
//                     className="aspect-square relative cursor-pointer group"
//                     onClick={() => {
//                       setSelectedArchivedPost(item);
//                       setCurrentPostIndex(index);
//                       setCurrentPostsList(allArchivedPosts);
//                       setShowArchivedPostModal(true);
//                     }}
//                   >
//                     {isVideo ? (
//                       <div className="relative w-full h-full">
//                         <video
//                           src={videoUrl}
//                           className="w-full h-full object-cover rounded-lg"
//                           muted
//                         />
//                         <div className="absolute inset-0 bg-black bg-opacity-20 group-hover:bg-opacity-30 transition-all rounded-lg" />
//                         <VideoCameraIcon className="absolute top-2 right-2 w-5 h-5 text-white" />
//                       </div>
//                     ) : (
//                       <div className="relative w-full h-full">
//                         <img
//                           src={imageUrl || 'https://via.placeholder.com/300'}
//                           alt="Archived post"
//                           className="w-full h-full object-cover rounded-lg"
//                           onError={(e) => {
//                             e.target.src = 'https://via.placeholder.com/300?text=Image+Not+Found';
//                           }}
//                         />
//                         <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-20 transition-all rounded-lg" />
//                       </div>
//                     )}
                    
//                     {/* Archive indicator */}
//                     <div className="absolute bottom-2 right-2">
//                       <ArchiveBoxIcon className="w-4 h-4 text-white fill-current" />
//                     </div>

//                     {/* Unarchive button */}
//                     <div className="absolute bottom-2 left-2 opacity-0 group-hover:opacity-100 transition-opacity">
//                       <button
//                         onClick={(e) => {
//                           e.stopPropagation();
//                           if (window.confirm('Are you sure you want to move this post back to your profile?')) {
//                             unarchivePost(item.id || item.postId);
//                           }
//                         }}
//                         className="bg-green-500 hover:bg-green-600 text-white p-1.5 rounded-full transition-colors"
//                         title="Move back to profile"
//                       >
//                         <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
//                           <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16l-4-4m0 0l4-4m-4 4h18" />
//                         </svg>
//                       </button>
//                     </div>
                    
//                     {/* Date archived */}
//                     <div className="absolute top-2 left-2 bg-black bg-opacity-50 rounded px-2 py-1">
//                       <p className="text-xs text-white">
//                         {item.archivedAt ? new Date(item.archivedAt).toLocaleDateString('en-US', {
//                           month: 'short',
//                           day: 'numeric'
//                         }) : 'Archived'}
//                       </p>
//                     </div>
//                   </div>
//                 );
//               })}
//             </div>
//             ) : (
//               <div className="text-center py-12">
//                 <ArchiveBoxIcon className="w-16 h-16 text-gray-300 mx-auto mb-4" />
//                 <h3 className="text-lg font-medium text-gray-900 mb-2">No archived posts</h3>
//                 <p className="text-gray-500">
//                   Posts you archive will appear here
//                 </p>
//                 <p className="text-gray-400 text-sm mt-2">
//                   Only you can see your archived posts
//                 </p>
//               </div>
//             )}
//           </div>
//         </div>

//         {/* Archived Post Modal */}
//         {selectedArchivedPost && showArchivedPostModal && (
//           <div className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-50">
//             <div className="bg-white rounded-lg max-w-md w-full mx-4 max-h-[90vh] overflow-y-auto">
//               {/* Modal Header */}
//               <div className="flex items-center justify-between p-4 border-b border-gray-200">
//                 <h3 className="text-lg font-semibold text-gray-900">Archived Post</h3>
//                 <div className="flex items-center space-x-2">
//                   {/* Unarchive Button */}
//                   <button
//                     onClick={() => {
//                       if (window.confirm('Are you sure you want to move this post back to your profile? It will be visible to your followers again.')) {
//                         unarchivePost(selectedArchivedPost.id || selectedArchivedPost.postId);
//                       }
//                     }}
//                     className="flex items-center space-x-1 px-3 py-1.5 bg-green-50 text-green-700 hover:bg-green-100 rounded-lg transition-colors"
//                     title="Move back to profile"
//                   >
//                     <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
//                       <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16l-4-4m0 0l4-4m-4 4h18" />
//                     </svg>
//                     <span className="text-sm font-medium">Unarchive</span>
//                   </button>
                  
//                   {/* Close Button */}
//                   <button
//                     onClick={() => {
//                       setSelectedArchivedPost(null);
//                       setShowArchivedPostModal(false);
//                       setCurrentPostIndex(0);
//                       setCurrentPostsList([]);
//                     }}
//                     className="p-2 hover:bg-gray-100 rounded-full transition-colors"
//                   >
//                     <XMarkIcon className="w-5 h-5 text-gray-600" />
//                   </button>
//                 </div>
//               </div>

//               {/* Post Content */}
//               <div className="p-4">
//                 <SocialPost
//                   key={selectedArchivedPost.id}
//                   postId={selectedArchivedPost.post?.id || selectedArchivedPost.id}
//                   username={selectedArchivedPost.post?.createdBy?.username || 'you'}
//                   handle={selectedArchivedPost.post?.createdBy?.username || 'you'}
//                   avatarSrc={selectedArchivedPost.post?.createdBy?.profileImage}
//                   postImageSrc={selectedArchivedPost.post?.imageUrl}
//                   postVideoSrc={selectedArchivedPost.post?.videoUrl}
//                   caption={selectedArchivedPost.post?.caption}
//                   likes={selectedArchivedPost.post?.likes?.length || 0}
//                   comments={selectedArchivedPost.post?.comments || []}
//                   isArchived={true}
//                 />
                
//                 {/* Archive Info */}
//                 <div className="mt-4 p-3 bg-purple-50 rounded-lg">
//                   <div className="flex items-center space-x-2">
//                     <ArchiveBoxIcon className="w-5 h-5 text-purple-600" />
//                     <div>
//                       <p className="text-sm font-medium text-purple-900">Archived Post</p>
//                       <p className="text-xs text-purple-600">
//                         Archived on {selectedArchivedPost.archivedAt ? 
//                           new Date(selectedArchivedPost.archivedAt).toLocaleDateString('en-US', {
//                             year: 'numeric',
//                             month: 'long',
//                             day: 'numeric'
//                           }) : 'Unknown date'
//                         }
//                       </p>
//                     </div>
//                   </div>
//                 </div>
//               </div>

//               {/* Navigation */}
//               {currentPostsList.length > 1 && (
//                 <div className="flex items-center justify-between p-4 border-t border-gray-200">
//                   <button
//                     onClick={() => {
//                       const newIndex = currentPostIndex > 0 ? currentPostIndex - 1 : currentPostsList.length - 1;
//                       setCurrentPostIndex(newIndex);
//                       setSelectedArchivedPost(currentPostsList[newIndex]);
//                     }}
//                     className="flex items-center space-x-2 px-3 py-2 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors"
//                   >
//                     <ChevronLeftIcon className="w-4 h-4" />
//                     <span className="text-sm">Previous</span>
//                   </button>
                  
//                   <span className="text-sm text-gray-500">
//                     {currentPostIndex + 1} of {currentPostsList.length}
//                   </span>
                  
//                   <button
//                     onClick={() => {
//                       const newIndex = currentPostIndex < currentPostsList.length - 1 ? currentPostIndex + 1 : 0;
//                       setCurrentPostIndex(newIndex);
//                       setSelectedArchivedPost(currentPostsList[newIndex]);
//                     }}
//                     className="flex items-center space-x-2 px-3 py-2 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors"
//                   >
//                     <span className="text-sm">Next</span>
//                     <ChevronRightIcon className="w-4 h-4" />
//                   </button>
//                 </div>
//               )}
//             </div>
//           </div>
//         )}

//         {/* Story Archive Modal */}
//         {showStoryArchive && (
//           <div className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-50">
//             <div className="bg-white rounded-lg max-w-4xl w-full mx-4 max-h-[90vh] overflow-y-auto">
//               {/* Story Archive Header */}
//               <div className="flex items-center justify-between p-4 border-b border-gray-200">
//                 <div className="flex items-center space-x-3">
//                   <ClockIcon className="w-6 h-6 text-purple-600" />
//                   <div>
//                     <h3 className="text-lg font-semibold text-gray-900">Story Archive</h3>
//                     <p className="text-sm text-gray-500">{archivedStories.length} stories</p>
//                   </div>
//                 </div>
//                 <button
//                   onClick={() => setShowStoryArchive(false)}
//                   className="p-2 hover:bg-gray-100 rounded-full transition-colors"
//                 >
//                   <XMarkIcon className="w-5 h-5 text-gray-600" />
//                 </button>
//               </div>

//               {/* Stories Grid */}
//               <div className="p-4">
//                 {archivedStories.length > 0 ? (
//                   <div className="grid grid-cols-4 md:grid-cols-6 lg:grid-cols-8 gap-2">
//                     {archivedStories.map((story, index) => (
//                       <div
//                         key={story.id}
//                         className="aspect-[3/4] relative cursor-pointer group"
//                         onClick={() => {
//                           setSelectedStory(story);
//                           setShowStoryViewer(true);
//                         }}
//                       >
//                         <img
//                           src={story.imageUrl}
//                           alt={story.caption || 'Story'}
//                           className="w-full h-full object-cover rounded-lg"
//                           onError={(e) => {
//                             e.target.src = 'https://via.placeholder.com/300x400?text=Story';
//                           }}
//                         />
//                         <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-20 transition-all rounded-lg" />
                        
//                         {/* Story date */}
//                         <div className="absolute bottom-1 left-1 bg-black bg-opacity-50 rounded px-1 py-0.5">
//                           <p className="text-xs text-white">
//                             {new Date(story.createdAt).toLocaleDateString('en-US', {
//                               month: 'short',
//                               day: 'numeric'
//                             })}
//                           </p>
//                         </div>
                        
//                         {/* Views count */}
//                         <div className="absolute top-1 right-1 bg-black bg-opacity-50 rounded px-1 py-0.5">
//                           <div className="flex items-center space-x-1">
//                             <EyeIcon className="w-3 h-3 text-white" />
//                             <p className="text-xs text-white">{story.views}</p>
//                           </div>
//                         </div>
//                       </div>
//                     ))}
//                   </div>
//                 ) : (
//                   <div className="text-center py-12">
//                     <ClockIcon className="w-16 h-16 text-gray-300 mx-auto mb-4" />
//                     <h3 className="text-lg font-medium text-gray-900 mb-2">No archived stories</h3>
//                     <p className="text-gray-500">Your stories will be archived here after 24 hours</p>
//                   </div>
//                 )}
//               </div>
//             </div>
//           </div>
//         )}

//         {/* Story Viewer Modal */}
//         {selectedStory && showStoryViewer && (
//           <div className="fixed inset-0 bg-black flex items-center justify-center z-50">
//             {/* Close button - Moved to very top */}
//             <button
//               onClick={() => {
//                 setSelectedStory(null);
//                 setShowStoryViewer(false);
//               }}
//               className="absolute top-4 right-4 z-30 p-3 bg-black bg-opacity-70 hover:bg-opacity-90 rounded-full transition-all duration-200 hover:scale-110 shadow-lg"
//               title="Close story"
//             >
//               <XMarkIcon className="w-6 h-6 text-white" />
//             </button>
            
//             <div className="relative max-w-md w-full mx-4">

//               {/* Story content */}
//               <div className="bg-black rounded-lg overflow-hidden">
//                 <div className="relative aspect-[9/16]">
//                   <img
//                     src={selectedStory.imageUrl}
//                     alt={selectedStory.caption || 'Story'}
//                     className="w-full h-full object-cover"
//                     onError={(e) => {
//                       e.target.src = 'https://via.placeholder.com/300x500?text=Story';
//                     }}
//                   />
                  
//                   {/* Story overlay info */}
//                   <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black to-transparent p-4">
//                     {selectedStory.caption && (
//                       <p className="text-white text-sm mb-2">{selectedStory.caption}</p>
//                     )}
//                     <div className="flex items-center justify-between text-white text-xs">
//                       <span>
//                         {new Date(selectedStory.createdAt).toLocaleDateString('en-US', {
//                           year: 'numeric',
//                           month: 'long',
//                           day: 'numeric',
//                           hour: '2-digit',
//                           minute: '2-digit'
//                         })}
//                       </span>
//                       <div className="flex items-center space-x-1">
//                         <EyeIcon className="w-4 h-4" />
//                         <span>{selectedStory.views} views</span>
//                       </div>
//                     </div>
//                   </div>
//                 </div>
//               </div>

//               {/* Navigation arrows */}
//               {archivedStories.length > 1 && (
//                 <>
//                   <button
//                     onClick={() => {
//                       const currentIndex = archivedStories.findIndex(s => s.id === selectedStory.id);
//                       const prevIndex = currentIndex > 0 ? currentIndex - 1 : archivedStories.length - 1;
//                       setSelectedStory(archivedStories[prevIndex]);
//                     }}
//                     className="absolute left-4 top-1/2 transform -translate-y-1/2 p-2 bg-black bg-opacity-50 hover:bg-opacity-70 rounded-full transition-colors"
//                   >
//                     <ChevronLeftIcon className="w-5 h-5 text-white" />
//                   </button>
                  
//                   <button
//                     onClick={() => {
//                       const currentIndex = archivedStories.findIndex(s => s.id === selectedStory.id);
//                       const nextIndex = currentIndex < archivedStories.length - 1 ? currentIndex + 1 : 0;
//                       setSelectedStory(archivedStories[nextIndex]);
//                     }}
//                     className="absolute right-4 top-1/2 transform -translate-y-1/2 p-2 bg-black bg-opacity-50 hover:bg-opacity-70 rounded-full transition-colors"
//                   >
//                     <ChevronRightIcon className="w-5 h-5 text-white" />
//                   </button>
//                 </>
//               )}
//             </div>
//           </div>
//         )}
//       </div>
//     );
//   };

//   // Render Activity Section
//   const renderActivitySection = () => {
//     // Filter out invalid items and ensure they have the required structure
//     const rawItems = activityTab === 'likes' ? likedPosts : commentedPosts;
//     const displayItems = rawItems.filter(item => {
//       if (!item || !item.post) {
//         console.warn('Filtering out invalid activity item:', item);
//         return false;
//       }
//       return true;
//     });

//     return (
//       <div className="min-h-screen bg-white">
//         {/* Header */}
//         <div className="sticky top-0 bg-white border-b border-gray-200 z-10">
//           <div className="flex items-center justify-between p-4">
//             <div className="flex items-center space-x-3">
//               <button
//                 onClick={() => setActiveSection(null)}
//                 className="p-2 hover:bg-gray-100 rounded-full transition-colors"
//               >
//                 <ArrowLeftIcon className="w-5 h-5 text-gray-600" />
//               </button>
//               <h1 className="text-xl font-semibold text-gray-900">Your Activity</h1>
//             </div>
//           </div>

//           {/* Tab Navigation */}
//           <div className="flex border-b border-gray-200">
//             <button
//               onClick={() => setActivityTab('likes')}
//               className={`flex-1 py-3 px-4 text-center font-medium transition-colors ${
//                 activityTab === 'likes'
//                   ? 'text-purple-600 border-b-2 border-purple-600 bg-purple-50'
//                   : 'text-gray-500 hover:text-gray-700'
//               }`}
//             >
//               <div className="flex items-center justify-center space-x-2">
//                 <HeartIcon className="w-5 h-5" />
//                 <span>Likes ({likedPosts.length})</span>
//               </div>
//             </button>
//             <button
//               onClick={() => setActivityTab('comments')}
//               className={`flex-1 py-3 px-4 text-center font-medium transition-colors ${
//                 activityTab === 'comments'
//                   ? 'text-purple-600 border-b-2 border-purple-600 bg-purple-50'
//                   : 'text-gray-500 hover:text-gray-700'
//               }`}
//             >
//               <div className="flex items-center justify-center space-x-2">
//                 <ChatBubbleLeftIcon className="w-5 h-5" />
//                 <span>Comments ({commentedPosts.length})</span>
//               </div>
//             </button>
//           </div>
//         </div>

//         {/* Content */}
//         <div className="p-4">
//           {displayItems.length === 0 ? (
//             <div className="flex flex-col items-center justify-center py-12 text-center">
//               <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mb-4">
//                 {activityTab === 'likes' ? (
//                   <HeartIcon className="w-8 h-8 text-gray-400" />
//                 ) : (
//                   <ChatBubbleLeftIcon className="w-8 h-8 text-gray-400" />
//                 )}
//               </div>
//               <h3 className="text-lg font-medium text-gray-900 mb-2">
//                 No {activityTab === 'likes' ? 'likes' : 'comments'} yet
//               </h3>
//               <p className="text-gray-500 max-w-sm">
//                 {activityTab === 'likes' 
//                   ? 'Posts you like will appear here'
//                   : 'Posts you comment on will appear here'
//                 }
//               </p>
//             </div>
//           ) : (
//             <div className="space-y-4">
//               {displayItems.map((item, index) => {
//                 // Safety check for item and item.post
//                 if (!item || !item.post) {
//                   console.warn('Invalid activity item:', item);
//                   return null;
//                 }

//                 const post = item.post;
//                 const createdBy = post.createdBy || {};

//                 return (
//                   <div key={item.id} className="bg-white border border-gray-200 rounded-lg overflow-hidden">
//                     {/* Activity Header */}
//                     <div className="p-3 border-b border-gray-100">
//                       <div className="flex items-center justify-between">
//                         <div className="flex items-center space-x-2">
//                           {activityTab === 'likes' ? (
//                             <HeartIcon className="w-5 h-5 text-red-500" />
//                           ) : (
//                             <ChatBubbleLeftIcon className="w-5 h-5 text-blue-500" />
//                           )}
//                           <span className="text-sm text-gray-600">
//                             You {activityTab === 'likes' ? 'liked' : 'commented on'} this post
//                           </span>
//                         </div>
//                         <span className="text-xs text-gray-400">
//                           {new Date(item.likedAt || item.commentedAt).toLocaleDateString('en-US', {
//                             month: 'short',
//                             day: 'numeric',
//                             hour: '2-digit',
//                             minute: '2-digit'
//                           })}
//                         </span>
//                       </div>
                      
//                       {/* Show comment if it's a comment activity */}
//                       {activityTab === 'comments' && item.comment && (
//                         <div className="mt-2 p-2 bg-gray-50 rounded text-sm text-gray-700">
//                           "{item.comment}"
//                         </div>
//                       )}
//                     </div>

//                     {/* Post Content */}
//                     <div className="flex p-3">
//                       {/* Post Image */}
//                       <div className="w-16 h-16 flex-shrink-0 mr-3">
//                         <img
//                           src={post.imageUrl || 'https://via.placeholder.com/64x64?text=Post'}
//                           alt={post.caption || 'Post'}
//                           className="w-full h-full object-cover rounded"
//                           onError={(e) => {
//                             e.target.src = 'https://via.placeholder.com/64x64?text=Post';
//                           }}
//                         />
//                       </div>

//                       {/* Post Details */}
//                       <div className="flex-1 min-w-0">
//                         <div className="flex items-center space-x-2 mb-1">
//                           <img
//                             src={createdBy.profileImage || 'https://via.placeholder.com/24x24?text=U'}
//                             alt={createdBy.username || 'User'}
//                             className="w-6 h-6 rounded-full"
//                             onError={(e) => {
//                               e.target.src = 'https://via.placeholder.com/24x24?text=U';
//                             }}
//                           />
//                           <span className="font-medium text-sm text-gray-900">
//                             {createdBy.username || 'Unknown User'}
//                           </span>
//                         </div>
                        
//                         <p className="text-sm text-gray-700 line-clamp-2 mb-2">
//                           {post.caption || 'No caption'}
//                         </p>
                        
//                         <div className="flex items-center space-x-4 text-xs text-gray-500">
//                           <span className="flex items-center space-x-1">
//                             <HeartIcon className="w-4 h-4" />
//                             <span>{post.likes?.length || 0}</span>
//                           </span>
//                           <span className="flex items-center space-x-1">
//                             <ChatBubbleLeftIcon className="w-4 h-4" />
//                             <span>{post.comments?.length || 0}</span>
//                           </span>
//                         </div>
//                       </div>
//                     </div>

//                     {/* Action Buttons */}
//                     <div className="px-3 pb-3">
//                       <div className="flex space-x-2 mb-2">
//                         <button
//                           onClick={() => handleActivityLike(post)}
//                           className="flex items-center space-x-1 px-3 py-1.5 bg-red-50 text-red-600 rounded-full text-sm hover:bg-red-100 transition-colors"
//                         >
//                           <HeartIcon className="w-4 h-4" />
//                           <span>Like</span>
//                         </button>
                        
//                         <button
//                           onClick={() => {
//                             const postKey = `${item.id}_${post.id}`;
//                             setShowCommentInput(prev => ({ 
//                               ...prev, 
//                               [postKey]: !prev[postKey] 
//                             }));
//                           }}
//                           className="flex items-center space-x-1 px-3 py-1.5 bg-blue-50 text-blue-600 rounded-full text-sm hover:bg-blue-100 transition-colors"
//                         >
//                           <ChatBubbleLeftIcon className="w-4 h-4" />
//                           <span>Comment</span>
//                         </button>
//                       </div>
//                       {/* Comment Input */}
//                       {(() => {
//                         const postKey = `${item.id}_${post.id}`;
//                         return showCommentInput[postKey] && (
//                           <div className="flex space-x-2">
//                             <input
                      
//                               type="text"
//                               value={commentInputs[postKey] || ''}
//                               onChange={(e) => setCommentInputs(prev => ({ 
//                                 ...prev, 
//                                 [postKey]: e.target.value 
//                               }))}
//                               placeholder="Add a comment..."
//                               className="flex-1 px-3 py-2 border border-gray-300 rounded-full text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
//                               onKeyPress={(e) => {
//                                 if (e.key === 'Enter') {
//                                   handleActivityComment(post, postKey);
//                                 }
//                               }}
//                             />
//                             <button
//                               onClick={() => handleActivityComment(post, postKey)}
//                               disabled={!commentInputs[postKey]?.trim()}
//                               className="px-4 py-2 bg-blue-500 text-white rounded-full text-sm hover:bg-blue-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
//                             >
//                               Post
//                             </button>
//                           </div>
//                         );
//                       })()}
//                     </div>
//                   </div>
//                 );
//               })}
//             </div>
//           )}
//         </div>
//       </div>
//     );
//   };

//   // Render Time Management Section
//   const renderTimeManagementSection = () => {
//     const currentSessionTime = sessionStartTime ? Math.floor((Date.now() - sessionStartTime) / 1000) : 0;
    
//     return (
//       <div className="min-h-screen bg-white">
//         {/* Header */}
//         <div className="sticky top-0 bg-white border-b border-gray-200 z-10">
//           <div className="flex items-center justify-between p-4">
//             <div className="flex items-center space-x-3">
//               <button
//                 onClick={() => setActiveSection(null)}
//                 className="p-2 hover:bg-gray-100 rounded-full transition-colors"
//               >
//                 <ArrowLeftIcon className="w-5 h-5 text-gray-600" />
//               </button>
//               <h1 className="text-xl font-semibold text-gray-900">Time Management</h1>
//             </div>
//           </div>
//         </div>

//         {/* Content */}
//         <div className="p-4 space-y-6">
//           {/* Current Session */}
//           <div className="bg-gradient-to-r from-orange-50 to-yellow-50 rounded-lg p-4 border border-orange-200">
//             <div className="flex items-center justify-between">
//               <div>
//                 <h3 className="text-lg font-semibold text-orange-900">Current Session</h3>
//                 <p className="text-sm text-orange-700">Time spent in this session</p>
//               </div>
//               <div className="text-right">
//                 <div className="text-2xl font-bold text-orange-600">
//                   {formatTime(currentSessionTime)}
//                 </div>
//                 <div className="flex items-center space-x-1 text-xs text-orange-600">
//                   <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
//                   <span>Active</span>
//                 </div>
//               </div>
//             </div>
//           </div>

//           {/* Today's Stats */}
//           <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
//             <div className="p-4 border-b border-gray-100">
//               <h3 className="text-lg font-semibold text-gray-900">Today's Usage</h3>
//             </div>
//             <div className="p-4">
//               <div className="flex items-center justify-between mb-4">
//                 <span className="text-gray-600">Total time today</span>
//                 <span className="text-xl font-bold text-blue-600">
//                   {formatTime(dailyTimeSpent + currentSessionTime)}
//                 </span>
//               </div>
              
//               {/* Progress bar */}
//               <div className="w-full bg-gray-200 rounded-full h-2 mb-2">
//                 <div 
//                   className="bg-blue-500 h-2 rounded-full transition-all duration-300"
//                   style={{ 
//                     width: `${Math.min((dailyTimeSpent + currentSessionTime) / 3600 * 100, 100)}%` 
//                   }}
//                 ></div>
//               </div>
//               <p className="text-xs text-gray-500">
//                 {dailyTimeSpent + currentSessionTime < 3600 
//                   ? `${Math.floor((3600 - dailyTimeSpent - currentSessionTime) / 60)} minutes until 1 hour`
//                   : 'Over 1 hour today'
//                 }
//               </p>
//             </div>
//           </div>

//           {/* Weekly Stats */}
//           <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
//             <div className="p-4 border-b border-gray-100">
//               <h3 className="text-lg font-semibold text-gray-900">This Week</h3>
//             </div>
//             <div className="p-4">
//               <div className="grid grid-cols-2 gap-4">
//                 <div className="text-center">
//                   <div className="text-2xl font-bold text-purple-600">
//                     {formatTime(weeklyTimeSpent)}
//                   </div>
//                   <div className="text-sm text-gray-500">Total this week</div>
//                 </div>
//                 <div className="text-center">
//                   <div className="text-2xl font-bold text-green-600">
//                     {formatTime(timeStats.average)}
//                   </div>
//                   <div className="text-sm text-gray-500">Daily average</div>
//                 </div>
//               </div>
//             </div>
//           </div>

//           {/* Comparison Stats */}
//           <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
//             <div className="p-4 border-b border-gray-100">
//               <h3 className="text-lg font-semibold text-gray-900">Comparison</h3>
//             </div>
//             <div className="p-4 space-y-4">
//               <div className="flex items-center justify-between">
//                 <div className="flex items-center space-x-3">
//                   <div className="w-3 h-3 bg-blue-500 rounded-full"></div>
//                   <span className="text-gray-700">Today</span>
//                 </div>
//                 <span className="font-medium">{formatTime(timeStats.today)}</span>
//               </div>
              
//               <div className="flex items-center justify-between">
//                 <div className="flex items-center space-x-3">
//                   <div className="w-3 h-3 bg-gray-400 rounded-full"></div>
//                   <span className="text-gray-700">Yesterday</span>
//                 </div>
//                 <span className="font-medium">{formatTime(timeStats.yesterday)}</span>
//               </div>
              
//               <div className="flex items-center justify-between">
//                 <div className="flex items-center space-x-3">
//                   <div className="w-3 h-3 bg-purple-500 rounded-full"></div>
//                   <span className="text-gray-700">This week</span>
//                 </div>
//                 <span className="font-medium">{formatTime(timeStats.thisWeek)}</span>
//               </div>
              
//               <div className="flex items-center justify-between">
//                 <div className="flex items-center space-x-3">
//                   <div className="w-3 h-3 bg-gray-300 rounded-full"></div>
//                   <span className="text-gray-700">Last week</span>
//                 </div>
//                 <span className="font-medium">{formatTime(timeStats.lastWeek)}</span>
//               </div>
//             </div>
//           </div>

//           {/* Tips Section */}
//           <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-lg p-4 border border-blue-200">
//             <div className="flex items-start space-x-3">
//               <InformationCircleIcon className="w-6 h-6 text-blue-600 flex-shrink-0 mt-0.5" />
//               <div>
//                 <h4 className="font-medium text-blue-900 mb-2">Time Management Tips</h4>
//                 <ul className="text-sm text-blue-800 space-y-1">
//                   <li>• Take breaks every 30-60 minutes</li>
//                   <li>• Set daily time limits for social media</li>
//                   <li>• Use focus mode when working</li>
//                   <li>• Track your most productive hours</li>
//                 </ul>
//               </div>
//             </div>
//           </div>

//           {/* Action Buttons */}
//           <div className="space-y-3">
//             <button
//               onClick={() => {
//                 const timeData = JSON.parse(localStorage.getItem('timeTracking') || '{}');
//                 console.log('📊 Full time tracking data:', timeData);
//                 window.alert(`Time tracking data logged to console!\n\nToday: ${formatTime(dailyTimeSpent)}\nThis week: ${formatTime(weeklyTimeSpent)}`);
//               }}
//               className="w-full p-3 bg-blue-50 text-blue-700 rounded-lg font-medium hover:bg-blue-100 transition-colors"
//             >
//               📊 View Detailed Stats
//             </button>
            
//             <button
//               onClick={() => {
//                 if (window.confirm('Are you sure you want to reset all time tracking data? This cannot be undone.')) {
//                   localStorage.removeItem('timeTracking');
//                   localStorage.removeItem('sessionStartTime');
//                   setDailyTimeSpent(0);
//                   setWeeklyTimeSpent(0);
//                   setTimeStats({
//                     today: 0,
//                     yesterday: 0,
//                     thisWeek: 0,
//                     lastWeek: 0,
//                     average: 0
//                   });
//                   startTimeTracking();
//                   console.log('🔄 Reset all time tracking data');
//                   window.alert('Time tracking data has been reset!');
//                 }
//               }}
//               className="w-full p-3 bg-red-50 text-red-700 rounded-lg font-medium hover:bg-red-100 transition-colors"
//             >
//               🔄 Reset Time Data
//             </button>
//           </div>
//         </div>
//       </div>
//     );
//   };

//   // Memoize filtered users at component level
//   const filteredUsers = React.useMemo(() => {
//     return allUsers.filter(user => 
//       user.username.toLowerCase().includes(searchQuery.toLowerCase()) ||
//       user.name.toLowerCase().includes(searchQuery.toLowerCase())
//     );
//   }, [allUsers, searchQuery]);

//   // Render Hide Story Section
//   const renderHideStorySection = () => {

//     return (
//       <div className="min-h-screen bg-white">
//         {/* Header */}
//         <div className="sticky top-0 bg-white border-b border-gray-200 z-10">
//           <div className="flex items-center justify-between p-4">
//             <div className="flex items-center space-x-3">
//               <button
//                 onClick={() => setActiveSection(null)}
//                 className="p-2 hover:bg-gray-100 rounded-full transition-colors"
//               >
//                 <ArrowLeftIcon className="w-5 h-5 text-gray-600" />
//               </button>
//               <h1 className="text-xl font-semibold text-gray-900">Hide Your Story</h1>
//             </div>
//           </div>
//         </div>

//         {/* Content */}
//         <div className="p-4">
//           {/* Debug Info - Current User */}
//           {user && (
//             <div className="bg-yellow-50 rounded-lg p-3 mb-4 border border-yellow-200">
//               <div className="flex items-center space-x-2">
//                 <div className="w-8 h-8 bg-yellow-500 rounded-full flex items-center justify-center">
//                   <span className="text-white text-sm font-bold">
//                     {(user.username || user.name || 'U').charAt(0).toUpperCase()}
//                   </span>
//                 </div>
//                 <div>
//                   <p className="text-sm font-medium text-yellow-800">
//                     Current User: {user.username || user.name || 'Unknown'}
//                   </p>
//                   <p className="text-xs text-yellow-700">
//                     ID: {user.id || 'No ID'} • This user won't appear in the list below
//                   </p>
//                 </div>
//               </div>
//             </div>
//           )}

//           {/* Info Section */}
//           <div className="bg-blue-50 rounded-lg p-4 mb-6 border border-blue-200">
//             <div className="flex items-start space-x-3">
//               <InformationCircleIcon className="w-6 h-6 text-blue-600 flex-shrink-0 mt-0.5" />
//               <div>
//                 <h3 className="font-medium text-blue-900 mb-1">Hide Your Story From</h3>
//                 <p className="text-sm text-blue-800 mb-2">
//                   People you hide your story from won't be able to see your story. They won't be notified that you've hidden your story from them.
//                 </p>
//                 <p className="text-xs text-blue-700 bg-blue-100 rounded px-2 py-1">
//                   💡 Note: You can only hide your story from other people, not from yourself.
//                 </p>
//               </div>
//             </div>
//           </div>

//           {/* Search Bar */}
//           <div className="mb-6">
//             <div className="relative">
//               <input
//                 type="text"
//                 placeholder="Search users..."
//                 value={searchQuery}
//                 onChange={(e) => setSearchQuery(e.target.value)}
//                 className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
//               />
//               <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
//                 <svg className="h-5 w-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
//                   <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
//                 </svg>
//               </div>
//             </div>
//           </div>

//           {/* Hidden Users Count */}
//           {hiddenFromStory.length > 0 && (
//             <div className="mb-4 p-3 bg-gray-50 rounded-lg">
//               <p className="text-sm text-gray-600">
//                 <span className="font-medium">{hiddenFromStory.length}</span> people are hidden from your story
//               </p>
//             </div>
//           )}

//           {/* Debug Info - Users Count */}
//           <div className="bg-gray-50 rounded-lg p-3 mb-4">
//             <p className="text-sm text-gray-600">
//               📊 Total Users: {allUsers.length} • Filtered Users: {filteredUsers.length} • Hidden Users: {hiddenFromStory.length}
//             </p>
//             {usersLoading && (
//               <p className="text-xs text-blue-600 mt-1">🔄 Loading users from database...</p>
//             )}
//             {usersError && (
//               <p className="text-xs text-red-600 mt-1">❌ Error loading users: {usersError.message}</p>
//             )}
//           </div>

//           {/* Users List */}
//           <div className="space-y-2">
//             {usersLoading && !usersLoaded ? (
//               // Loading skeleton
//               <div className="space-y-2">
//                 {[1, 2, 3, 4, 5].map((i) => (
//                   <div key={`skeleton-${i}`} className="flex items-center justify-between p-3 bg-white border border-gray-200 rounded-lg animate-pulse">
//                     <div className="flex items-center space-x-3">
//                       <div className="w-12 h-12 bg-gray-300 rounded-full"></div>
//                       <div>
//                         <div className="h-4 bg-gray-300 rounded w-24 mb-1"></div>
//                         <div className="h-3 bg-gray-200 rounded w-32"></div>
//                       </div>
//                     </div>
//                     <div className="h-8 bg-gray-300 rounded w-16"></div>
//                   </div>
//                 ))}
//               </div>
//             ) : filteredUsers.length === 0 ? (
//               <div className="text-center py-8">
//                 <UserIcon className="w-12 h-12 text-gray-400 mx-auto mb-3" />
//                 <p className="text-gray-500">
//                   {searchQuery ? 'No users found' : 'No users available'}
//                 </p>
//                 <p className="text-xs text-gray-400 mt-2">
//                   Debug: Check console for user loading details
//                 </p>
//               </div>
//             ) : (
//               filteredUsers.map((user) => {
//                 const isHidden = isUserHidden(user.id);
                
//                 return (
//                   <div
//                     key={`user-${user.id}-${user.username}`}
//                     className="flex items-center justify-between p-3 bg-white border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
//                   >
//                     <div className="flex items-center space-x-3">
//                       <div className="flex items-center space-x-3">
//                         <div className="relative">
//                           <img
//                             src={user.profileImage || 'https://via.placeholder.com/48x48?text=U'}
//                             alt={user.username}
//                             className="w-12 h-12 rounded-full object-cover"
//                             onError={(e) => {
//                               e.target.src = 'https://via.placeholder.com/48x48?text=U';
//                             }}
//                           />
//                           {user.isOnline && (
//                             <div className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 border-2 border-white rounded-full"></div>
//                           )}
//                         </div>
//                         <div>
//                           <h3 className="font-medium text-gray-900">{user.username}</h3>
//                           <p className="text-sm text-gray-500">{user.name}</p>
//                           <div className="flex items-center space-x-2 text-xs">
//                             {user.isFollowing && (
//                               <span className="text-blue-600">Following</span>
//                             )}
//                             {user.isOnline && (
//                               <span className="text-green-600">Online</span>
//                             )}
//                           </div>
//                         </div>
//                       </div>

//                       <div className="flex items-center space-x-2">
//                         {isHidden && (
//                           <span className="text-xs bg-red-100 text-red-800 px-2 py-1 rounded-full">
//                             Hidden
//                           </span>
//                         )}
                        
//                         <button
//                           onClick={() => {
//                             if (isHidden) {
//                               unhideUserFromStory(user.id);
//                             } else {
//                               hideUserFromStory(user.id);
//                             }
//                           }}
//                           className={`px-4 py-2 rounded-lg font-medium transition-colors ${
//                             isHidden
//                               ? 'bg-green-50 text-green-700 hover:bg-green-100'
//                               : 'bg-red-50 text-red-700 hover:bg-red-100'
//                           }`}
//                         >
//                           {isHidden ? (
//                             <div className="flex items-center space-x-1">
//                               <EyeIcon className="w-4 h-4" />
//                               <span>Unhide</span>
//                             </div>
//                           ) : (
//                             <div className="flex items-center space-x-1">
//                               <EyeSlashIcon className="w-4 h-4" />
//                               <span>Hide</span>
//                             </div>
//                           )}
//                         </button>
//                       </div>
//                     </div>
//                   </div>
//                 );
//               })
//             )}
//           </div>

//           {/* Action Buttons */}
//           <div className="mt-8 space-y-3">
//             <button
//               onClick={() => {
//                 const hiddenUsers = allUsers.filter(user => isUserHidden(user.id));
//                 console.log('👁️‍🗨️ Hidden users list:', hiddenUsers);
//                 window.alert(`Hidden Users: ${hiddenUsers.length}\n\n${hiddenUsers.map(u => `• ${u.username} (${u.name})`).join('\n')}`);
//               }}
//               className="w-full p-3 bg-blue-50 text-blue-700 rounded-lg font-medium hover:bg-blue-100 transition-colors"
//             >
//               👁️‍🗨️ View Hidden Users List
//             </button>
            
//             <button
//               onClick={() => {
//                 if (window.confirm('Are you sure you want to unhide all users? They will be able to see your story again.')) {
//                   setHiddenFromStory([]);
//                   localStorage.setItem('hiddenFromStory', JSON.stringify([]));
//                   console.log('👁️ Unhidden all users from story');
//                   window.alert('All users have been unhidden from your story!');
//                 }
//               }}
//               className="w-full p-3 bg-green-50 text-green-700 rounded-lg font-medium hover:bg-green-100 transition-colors"
//             >
//               👁️ Unhide All Users
//             </button>
            
//             <button
//               onClick={() => {
//                 if (window.confirm('Are you sure you want to reset the hide story data? This will unhide all users.')) {
//                   localStorage.removeItem('hiddenFromStory');
//                   loadHiddenUsers();
//                   console.log('🔄 Reset hide story data');
//                   window.alert('Hide story data has been reset!');
//                 }
//               }}
//               className="w-full p-3 bg-red-50 text-red-700 rounded-lg font-medium hover:bg-red-100 transition-colors"
//             >
//               🔄 Reset Hide Story Data
//             </button>
//           </div>
//         </div>
//       </div>
//     );
//   };

  // Main settings menu
  const settingsOptions = [
    {
      id: 'saved',
      title: 'Saved',
      subtitle: 'View your saved posts and videos',
      icon: BookmarkIcon,
      color: 'text-blue-600',
      bgColor: 'bg-blue-50'
    },
    {
      id: 'archive',
      title: 'Archive',
      subtitle: 'Posts only you can see',
      icon: ArchiveBoxIcon,
      color: 'text-purple-600',
      bgColor: 'bg-purple-50'
    },
    {
      id: 'activity',
      title: 'Your Activity',
      subtitle: 'Review posts you\'ve liked and commented on',
      icon: ChartBarIcon,
      color: 'text-green-600',
      bgColor: 'bg-green-50'
    },
    {
      id: 'privacy',
      title: 'Privacy',
      subtitle: 'Manage your account privacy',
      icon: LockClosedIcon,
      color: 'text-red-600',
      bgColor: 'bg-red-50'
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
      id: 'time',
      title: 'Time Management',
      subtitle: 'See how much time you spend on this app',
      icon: ClockIcon,
      color: 'text-orange-600',
      bgColor: 'bg-orange-50'
    },
    {
      id: 'hideStory',
      title: 'Hide Your Story',
      subtitle: 'Hide your story from specific people',
      icon: EyeSlashIcon,
      color: 'text-indigo-600',
      bgColor: 'bg-indigo-50'
    }
  ];

  const renderMainSettings = () => (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200">
        <div className="flex items-center justify-between p-4">
          <div className="flex items-center space-x-3">
            <button
              onClick={onBack}
              className="p-2 hover:bg-gray-100 rounded-full transition-colors"
            >
              <ArrowLeftIcon className="w-5 h-5 text-gray-600" />
            </button>
            <h1 className="text-xl font-semibold text-gray-900">Settings</h1>
          </div>
        </div>
      </div>

      {/* Settings Options */}
      <div className="p-4 space-y-2">
        {settingsOptions.map((option) => (
          <button
            key={option.id}
            onClick={() => setActiveSection(option.id)}
            className="w-full flex items-center justify-between p-4 bg-white rounded-lg border border-gray-200 hover:bg-gray-50 transition-colors"
          >
            <div className="flex items-center space-x-4">
              <div className={`p-3 rounded-full ${option.bgColor}`}>
                <option.icon className={`w-6 h-6 ${option.color}`} />
              </div>
              <div className="text-left">
                <h3 className="font-medium text-gray-900">{option.title}</h3>
                <p className="text-sm text-gray-500">{option.subtitle}</p>
                {option.id === 'saved' && (
                  <p className="text-xs text-blue-600 mt-1">
                    {localSavedPosts.length + localSavedVideos.length} items saved
                  </p>
                )}
                {option.id === 'archive' && (
                  <p className="text-xs text-purple-600 mt-1">
                    {archivedStories.length} stories • {localArchivedPosts.length} posts
                  </p>
                )}
                {option.id === 'activity' && (
                  <p className="text-xs text-green-600 mt-1">
                    {likedPosts.length + commentedPosts.length} activities tracked
                  </p>
                )}
                {option.id === 'time' && (
                  <p className="text-xs text-orange-600 mt-1">
                    Today: {formatTime(dailyTimeSpent)} • This week: {formatTime(weeklyTimeSpent)}
                  </p>
                )}
                {option.id === 'hideStory' && (
                  <p className="text-xs text-indigo-600 mt-1">
                    {hiddenFromStory.length} people hidden from your story
                  </p>
                )}
              </div>
            </div>
            <ChevronRightIcon className="w-5 h-5 text-gray-400" />
          </button>
        ))}
        

      </div>
    </div>
  );

  // Lightweight section renderers (self-contained, use existing local state only)
  const SectionHeader = ({ title, subtitle }) => (
    <div className="sticky top-0 bg-white border-b border-gray-200 z-10">
      <div className="flex items-center justify-between p-4">
        <div className="flex items-center space-x-3">
          <button
            onClick={() => setActiveSection(null)}
            className="p-2 hover:bg-gray-100 rounded-full transition-colors"
          >
            <ArrowLeftIcon className="w-5 h-5 text-gray-600" />
          </button>
          <div>
            <h1 className="text-xl font-semibold text-gray-900">{title}</h1>
            {subtitle ? (
              <p className="text-sm text-gray-500">{subtitle}</p>
            ) : null}
          </div>
        </div>
      </div>
    </div>
  );

  const renderSavedSection = () => {
    // Prefer backend data if available, otherwise use local storage
    const backendSavedPosts = Array.isArray(savedPostsData?.getSavedPosts)
      ? savedPostsData.getSavedPosts
      : [];
    const backendSavedVideos = Array.isArray(savedVideosData?.getSavedVideos)
      ? savedVideosData.getSavedVideos
      : [];

    const allSavedPosts = backendSavedPosts.length > 0
      ? backendSavedPosts
      : (Array.isArray(localSavedPosts) ? localSavedPosts : []);
    const allSavedVideos = backendSavedVideos.length > 0
      ? backendSavedVideos
      : (Array.isArray(localSavedVideos) ? localSavedVideos : []);

    const postItems = allSavedPosts;
    const videoItems = allSavedVideos;
    const videoPlainItems = videoItems.map(v => v.video || v);
    const imagePlainItems = postItems
      .map(p => p.post || p)
      .filter(p => !(p?.videoUrl || p?.isVideo));

    const displayItems = savedTab === 'posts'
      ? postItems
      : savedTab === 'reels'
        ? videoItems
        : [...postItems, ...videoItems];

    return (
      <div className="min-h-screen bg-white">
        <SectionHeader title="Saved" subtitle={`${displayItems.length} ${displayItems.length === 1 ? 'item' : 'items'}`} />
        <div className="p-4">
          <div className="flex border-b border-gray-200 mb-3">
            {[
              { id: 'all', label: 'All', count: postItems.length + videoItems.length },
              { id: 'posts', label: 'Posts', count: postItems.length },
              { id: 'reels', label: 'Reels', count: videoItems.length }
            ].map(tab => (
              <button
                key={tab.id}
                onClick={() => setSavedTab(tab.id)}
                className={`flex-1 py-3 px-4 text-sm font-medium border-b-2 transition-colors ${
                  savedTab === tab.id
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700'
                }`}
              >
                {tab.label} ({tab.count})
              </button>
            ))}
          </div>
          {displayItems.length > 0 ? (
            <div className="grid grid-cols-3 gap-1">
              {displayItems.map((item, index) => {
                const isVideo = item.video || item.post?.isVideo || item.post?.videoUrl || item.videoUrl;
                const imageUrl = item.post?.imageUrl || item.video?.thumbnailUrl || item.imageUrl;
                const videoUrl = item.post?.videoUrl || item.video?.videoUrl || item.videoUrl;
                const itemId = (item.video?.id) || (item.post?.id) || item.id;
                return (
                  <div
                    key={itemId || index}
                    className="aspect-square relative group cursor-pointer"
                    onClick={() => {
                      if (isVideo) {
                        const videoObj = item.video || item.post || item;
                        const foundIndex = videoPlainItems.findIndex(v => v?.id === videoObj?.id);
                        setReelItems(videoPlainItems);
                        setCurrentReelIndex(foundIndex >= 0 ? foundIndex : 0);
                        setShowReelViewer(true);
                      }
                    }}
                  >
                    {isVideo ? (
                      <div className="relative w-full h-full">
                        <video src={videoUrl} className="w-full h-full object-cover rounded-lg" muted />
                        <div className="absolute inset-0 bg-black/20 group-hover:bg-black/30 transition-all rounded-lg" />
                        <VideoCameraIcon className="absolute top-2 right-2 w-5 h-5 text-white" />
                        {/* Likes count for reel tile */}
                        <div className="absolute bottom-1 left-1 flex items-center gap-1 bg-black/40 text-white px-2 py-0.5 rounded-full">
                          <HeartIcon className="w-4 h-4 text-red-400" />
                          <span className="text-xs font-medium">
                            {Array.isArray((item.video || item).likes) ? (item.video || item).likes.length : 0}
                          </span>
                        </div>
                      </div>
                    ) : (
                      <div
                        className="relative w-full h-full"
                        onClick={() => {
                          const postObj = item.post || item;
                          const foundIndex = imagePlainItems.findIndex(p => p?.id === postObj?.id);
                          setPostItemsSimple(imagePlainItems);
                          setCurrentPostViewIndex(foundIndex >= 0 ? foundIndex : 0);
                          setShowPostViewer(true);
                        }}
                      >
                        <img
                          src={imageUrl || 'https://via.placeholder.com/300'}
                          alt="Saved"
                          className="w-full h-full object-cover rounded-lg"
                          onError={(e) => { e.currentTarget.src = 'https://via.placeholder.com/300?text=Image+Not+Found'; }}
                        />
                        <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-all rounded-lg" />
                        {/* Likes count for post tile */}
                        <div className="absolute bottom-1 left-1 flex items-center gap-1 bg-black/40 text-white px-2 py-0.5 rounded-full">
                          <HeartIcon className="w-4 h-4 text-red-400" />
                          <span className="text-xs font-medium">
                            {Array.isArray((item.post || item).likes) ? (item.post || item).likes.length : 0}
                          </span>
                        </div>
                      </div>
                    )}
                    <div className="absolute bottom-2 right-2">
                      <BookmarkIcon className="w-4 h-4 text-white" />
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="text-center py-12">
              <BookmarkIcon className="w-16 h-16 text-gray-300 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">No saved items</h3>
              <p className="text-gray-500">Posts and videos you save will appear here</p>
            </div>
          )}
        </div>

        {/* Reel Viewer Modal */}
        {showReelViewer && reelItems.length > 0 && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80">
            <button
              aria-label="Close"
              className="absolute top-4 right-4 p-2 rounded-full bg-white/10 hover:bg-white/20"
              onClick={() => setShowReelViewer(false)}
            >
              <XMarkIcon className="w-7 h-7 text-white" />
            </button>

            <button
              aria-label="Previous"
              className="absolute left-4 p-2 rounded-full bg-white/10 hover:bg-white/20"
              onClick={() => setCurrentReelIndex((prev) => (prev > 0 ? prev - 1 : reelItems.length - 1))}
            >
              <ChevronLeftIcon className="w-7 h-7 text-white" />
            </button>

            <div className="relative w-full max-w-[420px] aspect-[9/16] bg-black rounded-xl overflow-hidden shadow-2xl">
              {reelItems[currentReelIndex]?.videoUrl ? (
                <video
                  key={reelItems[currentReelIndex].id || currentReelIndex}
                  src={reelItems[currentReelIndex].videoUrl}
                  className="w-full h-full object-contain bg-black"
                  autoPlay
                  controls
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-white">Video not available</div>
              )}
              {/* Actions overlay (like/comment/share/save) */}
              <div className="absolute bottom-4 left-4 right-4 flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className="flex items-center gap-1 bg-black/40 text-white px-3 py-1.5 rounded-full">
                    <HeartIcon className="w-5 h-5 text-red-400" />
                    <span className="text-sm font-medium">
                      {Array.isArray(reelItems[currentReelIndex]?.likes) ? reelItems[currentReelIndex].likes.length : 0}
                    </span>
                  </div>
                  <div className="flex items-center gap-1 bg-black/40 text-white px-3 py-1.5 rounded-full">
                    <ChatBubbleLeftIcon className="w-5 h-5" />
                    <span className="text-sm font-medium">
                      {Array.isArray(reelItems[currentReelIndex]?.comments) ? reelItems[currentReelIndex].comments.length : 0}
                    </span>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <button className="bg-white/10 hover:bg-white/20 text-white px-3 py-1.5 rounded-full text-sm">Share</button>
                  <button className="bg-white/10 hover:bg-white/20 text-white px-3 py-1.5 rounded-full text-sm">Save</button>
                </div>
              </div>
            </div>

            <button
              aria-label="Next"
              className="absolute right-4 p-2 rounded-full bg-white/10 hover:bg-white/20"
              onClick={() => setCurrentReelIndex((prev) => (prev < reelItems.length - 1 ? prev + 1 : 0))}
            >
              <ChevronRightIcon className="w-7 h-7 text-white" />
            </button>
          </div>
        )}

        {/* Post (Image) Viewer Modal */}
        {showPostViewer && postItemsSimple.length > 0 && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80">
            <button
              aria-label="Close"
              className="absolute top-4 right-4 p-2 rounded-full bg-white/10 hover:bg-white/20"
              onClick={() => setShowPostViewer(false)}
            >
              <XMarkIcon className="w-7 h-7 text-white" />
            </button>

            <button
              aria-label="Previous"
              className="absolute left-4 p-2 rounded-full bg-white/10 hover:bg-white/20"
              onClick={() => setCurrentPostViewIndex((prev) => (prev > 0 ? prev - 1 : postItemsSimple.length - 1))}
            >
              <ChevronLeftIcon className="w-7 h-7 text-white" />
            </button>

            <div className="relative w-full max-w-3xl aspect-square bg-black rounded-xl overflow-hidden shadow-2xl flex items-center justify-center">
              {postItemsSimple[currentPostViewIndex]?.imageUrl ? (
                <img
                  key={postItemsSimple[currentPostViewIndex].id || currentPostViewIndex}
                  src={postItemsSimple[currentPostViewIndex].imageUrl}
                  alt="Post"
                  className="max-h-[90vh] max-w-full object-contain"
                  onError={(e) => { e.currentTarget.src = 'https://via.placeholder.com/800?text=Image+Not+Found'; }}
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-white">Image not available</div>
              )}
              {/* Likes overlay */}
              <div className="absolute bottom-4 left-4 flex items-center gap-2 bg-black/40 text-white px-3 py-1.5 rounded-full">
                <HeartIcon className="w-5 h-5 text-red-400" />
                <span className="text-sm font-medium">
                  {Array.isArray(postItemsSimple[currentPostViewIndex]?.likes) ? postItemsSimple[currentPostViewIndex].likes.length : 0}
                </span>
              </div>
            </div>

            <button
              aria-label="Next"
              className="absolute right-4 p-2 rounded-full bg-white/10 hover:bg-white/20"
              onClick={() => setCurrentPostViewIndex((prev) => (prev < postItemsSimple.length - 1 ? prev + 1 : 0))}
            >
              <ChevronRightIcon className="w-7 h-7 text-white" />
            </button>
          </div>
        )}
      </div>
    );
  };

  const renderArchiveSection = () => {
    const backendArchivedPosts = Array.isArray(archivedPostsData?.getArchivedPosts)
      ? archivedPostsData.getArchivedPosts
      : [];
    const posts = backendArchivedPosts.length > 0
      ? backendArchivedPosts
      : (Array.isArray(localArchivedPosts) ? localArchivedPosts : []);
    const storiesCount = Array.isArray(archivedStories) ? archivedStories.length : 0;
    return (
      <div className="min-h-screen bg-white">
        <SectionHeader title="Archive" subtitle={`${storiesCount} stories • ${posts.length} ${posts.length === 1 ? 'post' : 'posts'}`} />
        <div className="p-4">
          {/* Stories header with button */}
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-lg font-semibold text-gray-900">Stories</h2>
            <div className="flex items-center gap-3">
              <button
                onClick={() => {
                  setShowStoryList(true);
                }}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium"
              >
                📚 Stories ({storiesCount})
              </button>
            </div>
          </div>
          {/* Stories are only shown when the Stories button is clicked (no preview grid) */}
          
          {/* Divider */}
          <div className="border-b border-gray-200 mb-6"></div>

          {/* Posts/Reels header */}
          <div className="flex items-center justify-between mb-3 mt-6">
            <h2 className="text-lg font-semibold text-gray-900">Posts & Reels</h2>
          </div>

          {posts.length > 0 ? (
            <div className="grid grid-cols-3 gap-1">
              {posts.map((item, index) => {
                const isVideo = item.post?.isVideo || item.post?.videoUrl || item.videoUrl;
                const imageUrl = item.post?.imageUrl || item.imageUrl;
                const videoUrl = item.post?.videoUrl || item.videoUrl;
                return (
                  <div key={item.id || index} className="aspect-square relative group">
                    {isVideo ? (
                      <div className="relative w-full h-full">
                        <video src={videoUrl} className="w-full h-full object-cover rounded-lg" muted />
                        <div className="absolute inset-0 bg-black/20 group-hover:bg-black/30 transition-all rounded-lg" />
                        <VideoCameraIcon className="absolute top-2 right-2 w-5 h-5 text-white" />
                      </div>
                    ) : (
                      <div className="relative w-full h-full">
                        <img
                          src={imageUrl || 'https://via.placeholder.com/300'}
                          alt="Archived"
                          className="w-full h-full object-cover rounded-lg"
                          onError={(e) => { e.currentTarget.src = 'https://via.placeholder.com/300?text=Image+Not+Found'; }}
                        />
                        <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-all rounded-lg" />
                      </div>
                    )}
                    {/* Show in Profile button on hover */}
                    <button
                      className="absolute bottom-2 right-2 px-2 py-1 text-xs bg-white/80 hover:bg-white text-gray-800 rounded shadow hidden group-hover:block"
                      onClick={() => {
                        try {
                          const postId = item.post?.id || item.id;
                          if (!postId) return;
                          
                          // Move post back to profile
                          const profilePosts = JSON.parse(localStorage.getItem('profilePosts') || '[]');
                          const postToMove = item.post || item;
                          
                          // Add to profile posts
                          profilePosts.unshift(postToMove);
                          localStorage.setItem('profilePosts', JSON.stringify(profilePosts));
                          
                          // Remove from archived posts
                          const updatedArchived = posts.filter(p => (p.post?.id || p.id) !== postId);
                          setLocalArchivedPosts(updatedArchived);
                          localStorage.setItem('archivedPosts', JSON.stringify(updatedArchived));
                          
                          // Dispatch event to notify profile to refresh
                          const profileUpdateEvent = new CustomEvent('profileUpdated');
                          window.dispatchEvent(profileUpdateEvent);
                          
                          console.log('📱 Post moved back to profile:', postId);
                          alert('✅ Post moved back to profile successfully!');
                        } catch (e) {
                          console.error('Move to profile failed', e);
                          alert('❌ Failed to move post to profile. Please try again.');
                        }
                      }}
                    >
                      Show in Profile
                    </button>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="text-center py-12">
              <ArchiveBoxIcon className="w-16 h-16 text-gray-300 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">No archived posts</h3>
              <p className="text-gray-500">Your archived posts will appear here</p>
            </div>
          )}
        </div>

        {/* Story Viewer Modal */}
        {showStoryViewer && Array.isArray(archivedStories) && archivedStories.length > 0 && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80">
            {/* Close button */}
            <button
              aria-label="Close"
              className="absolute top-4 right-4 p-2 rounded-full bg-black/50 hover:bg-black/70 transition-colors"
              onClick={() => {
                // Increment views for the current story before closing
                if (archivedStories[currentStoryIndex]?.id) {
                  incrementStoryViews(archivedStories[currentStoryIndex].id);
                }
                setShowStoryViewer(false);
              }}
            >
              <XMarkIcon className="w-7 h-7 text-white" />
            </button>

            {/* Navigation arrows */}
            {archivedStories.length > 1 && (
              <>
                <button
                  aria-label="Previous"
                  className="absolute left-4 top-1/2 transform -translate-y-1/2 p-2 rounded-full bg-black/50 hover:bg-black/70 transition-colors"
                  onClick={() => {
                    const newIndex = (currentStoryIndex > 0 ? currentStoryIndex - 1 : archivedStories.length - 1);
                    // Increment views for the story we're leaving
                    if (archivedStories[currentStoryIndex]?.id) {
                      incrementStoryViews(archivedStories[currentStoryIndex].id);
                    }
                    setCurrentStoryIndex(newIndex);
                  }}
                >
                  <ChevronLeftIcon className="w-7 h-7 text-white" />
                </button>

                <button
                  aria-label="Next"
                  className="absolute right-4 top-1/2 transform -translate-y-1/2 p-2 rounded-full bg-black/50 hover:bg-black/70 transition-colors"
                  onClick={() => {
                    const newIndex = (currentStoryIndex < archivedStories.length - 1 ? currentStoryIndex + 1 : 0);
                    // Increment views for the story we're leaving
                    if (archivedStories[currentStoryIndex]?.id) {
                      incrementStoryViews(archivedStories[currentStoryIndex].id);
                    }
                    setCurrentStoryIndex(newIndex);
                  }}
                >
                  <ChevronRightIcon className="w-7 h-7 text-white" />
                </button>
              </>
            )}

            {/* Story content (Instagram-like box) */}
            <div className="w-full px-4">
              <div className="mx-auto w-full max-w-[460px] sm:max-w-[500px] md:max-w-[560px] lg:max-w-[620px]">
                <div className="rounded-2xl bg-white/5 border border-white/10 shadow-2xl backdrop-blur-sm p-2">
                  <div className="aspect-[9/16] bg-black rounded-xl overflow-hidden relative">
                    {archivedStories[currentStoryIndex]?.imageUrl ? (
                      <>
                        <img
                          key={archivedStories[currentStoryIndex].id || currentStoryIndex}
                          src={archivedStories[currentStoryIndex].imageUrl}
                          alt="Story"
                          className="w-full h-full object-cover"
                          onError={(e) => { e.currentTarget.src = 'https://via.placeholder.com/400x700?text=Story'; }}
                        />
                        {/* Story overlay info */}
                        <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/80 to-transparent p-4">
                          {archivedStories[currentStoryIndex]?.caption && (
                            <p className="text-white text-sm mb-2">{archivedStories[currentStoryIndex].caption}</p>
                          )}
                          <div className="flex items-center justify-between text-white/90 text-xs">
                            <span>
                              {new Date(archivedStories[currentStoryIndex]?.createdAt || Date.now()).toLocaleDateString('en-US', {
                                year: 'numeric',
                                month: 'long',
                                day: 'numeric',
                                hour: '2-digit',
                                minute: '2-digit'
                              })}
                            </span>
                            {archivedStories[currentStoryIndex]?.views && (
                              <div className="flex items-center space-x-1">
                                <EyeIcon className="w-4 h-4" />
                                <span>{archivedStories[currentStoryIndex].views} views</span>
                              </div>
                            )}
                          </div>
                        </div>
                        {/* Story counter */}
                        {archivedStories.length > 1 && (
                          <div className="absolute top-4 left-4 bg-black/60 rounded-full px-3 py-1">
                            <span className="text-white text-xs font-medium">
                              {currentStoryIndex + 1} of {archivedStories.length}
                            </span>
                          </div>
                        )}
                      </>
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-white">Story not available</div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Story List Modal */}
        {showStoryList && Array.isArray(archivedStories) && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70">
            <div className="bg-white rounded-xl w-full max-w-md max-h-[80vh] overflow-hidden shadow-2xl">
              <div className="flex items-center justify-between p-4 border-b">
                <div className="flex items-center space-x-3">
                  <ClockIcon className="w-6 h-6 text-purple-600" />
                  <div>
                    <h3 className="text-lg font-semibold">Story Archive</h3>
                    <p className="text-sm text-gray-500">{archivedStories.length} stories</p>
                  </div>
                </div>
                <button className="p-2 hover:bg-gray-100 rounded-full transition-colors" onClick={() => setShowStoryList(false)}>
                  <XMarkIcon className="w-6 h-6 text-gray-700" />
                </button>
              </div>
              <div className="p-3 divide-y max-h-[65vh] overflow-auto">
                {archivedStories.length === 0 ? (
                  <div className="text-center py-8">
                    <ClockIcon className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                    <p className="text-sm text-gray-500">No stories archived</p>
                    <p className="text-xs text-gray-400 mt-1">Your stories will be archived here after 24 hours</p>
                  </div>
                ) : (
                  archivedStories.map((s, idx) => (
                    <div key={s.id || idx} className="flex items-center gap-3 p-3 hover:bg-gray-50 transition-colors">
                      <button
                        className="flex items-center gap-3 flex-1"
                        onClick={() => {
                          setCurrentStoryIndex(idx);
                          setShowStoryList(false);
                          setShowStoryViewer(true);
                        }}
                      >
                        <div className="relative">
                          <img
                            src={s.imageUrl}
                            alt="Story"
                            className="w-12 h-16 object-cover rounded"
                            onError={(e) => { e.currentTarget.src = 'https://via.placeholder.com/60x80?text=Story'; }}
                          />
                          {/* Story indicator */}
                          <div className="absolute bottom-0 right-0">
                            <ClockIcon className="w-3 h-3 text-white fill-current" />
                          </div>
                        </div>
                        <div className="text-left flex-1">
                          <p className="text-sm font-medium text-gray-900 line-clamp-1">{s.caption || 'Story'}</p>
                          <div className="flex items-center justify-between mt-1">
                            <p className="text-xs text-gray-500">
                              {new Date(s.createdAt || Date.now()).toLocaleDateString('en-US', {
                                month: 'short',
                                day: 'numeric',
                                year: 'numeric'
                              })}
                            </p>
                            {s.views && (
                              <div className="flex items-center space-x-1">
                                <EyeIcon className="w-3 h-3 text-gray-400" />
                                <span className="text-xs text-gray-400">{s.views}</span>
                              </div>
                            )}
                          </div>
                        </div>
                      </button>
                      
                      {/* Archive Now button */}
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          if (s.id) {
                            incrementStoryViews(s.id);
                            alert(`Story "${s.caption || 'Story'}" views incremented!`);
                          }
                        }}
                        className="px-3 py-1 bg-purple-100 text-purple-700 text-xs rounded-full hover:bg-purple-200 transition-colors"
                        title="Increment views"
                      >
                        👁️ +1
                      </button>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    );
  };

  const renderPrivacySection = () => {
    return (
      <div className="min-h-screen bg-white">
        <SectionHeader title="Privacy" subtitle="Manage your account privacy settings" />
        <div className="p-4 space-y-4">
          {/* Private Account Toggle */}
          <div className="bg-white border border-gray-200 rounded-lg p-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <div className="p-2 bg-red-50 rounded-full">
                  <LockClosedIcon className="w-5 h-5 text-red-600" />
                </div>
                <div>
                  <h3 className="font-medium text-gray-900">Private Account</h3>
                  <p className="text-sm text-gray-500">
                    When your account is private, only people you approve can see your photos and videos
                  </p>
                </div>
              </div>
              <button
                onClick={togglePrivateAccount}
                disabled={isPrivacyUpdating}
                className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2 ${
                  isPrivateAccount ? 'bg-red-600' : 'bg-gray-200'
                } ${isPrivacyUpdating ? 'opacity-60 cursor-not-allowed' : ''}`}
                aria-busy={isPrivacyUpdating}
                aria-label="Toggle private account"
              >
                <span
                  className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                    isPrivateAccount ? 'translate-x-6' : 'translate-x-1'
                  }`}
                />
              </button>
            </div>
            {isPrivateAccount && (
              <div className="mt-3 p-3 bg-red-50 rounded-lg">
                <div className="flex items-start space-x-2">
                  <ExclamationTriangleIcon className="w-4 h-4 text-red-600 mt-0.5 flex-shrink-0" />
                  <div className="text-sm text-red-700">
                    <p className="font-medium">Your account is private</p>
                    <p className="text-xs mt-1">
                      Only approved followers can see your posts, stories, and profile information.
                    </p>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Additional Privacy Options */}
          <div className="bg-white border border-gray-200 rounded-lg p-4">
            <h3 className="font-medium text-gray-900 mb-3">Additional Privacy Settings</h3>
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <div className="p-2 bg-blue-50 rounded-full">
                    <EyeIcon className="w-4 h-4 text-blue-600" />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-900">Story Privacy</p>
                    <p className="text-xs text-gray-500">Control who can see your stories</p>
                  </div>
                </div>
                <button
                  onClick={() => setActiveSection('hideStory')}
                  className="text-blue-600 text-sm font-medium hover:text-blue-700"
                >
                  Manage
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  };

  const renderActivitySection = () => {
    const likes = Array.isArray(likedPosts) ? likedPosts : [];
    const comments = Array.isArray(commentedPosts) ? commentedPosts : [];
    const headerSubtitle = `${likes.length} likes • ${comments.length} comments`;
    return (
      <div className="min-h-screen bg-white">
        <SectionHeader title="Your Activity" subtitle={headerSubtitle} />
        <div className="p-4 space-y-5">
          {/* Big toggle buttons */}
              <div className="flex gap-3">
            <button
              onClick={() => setActivityTab('likes')}
                  className={`flex-1 flex items-center justify-center gap-3 py-3 rounded-lg border transition-all ${
                activityTab === 'likes'
                  ? 'bg-green-50 border-green-300 text-green-700 shadow'
                  : 'bg-white border-gray-200 text-gray-600 hover:bg-gray-50'
              }`}
            >
                  <HeartIcon className="w-5 h-5" />
              <div className="text-left">
                    <div className="text-[13px] font-semibold">Likes</div>
                    <div className="text-[11px]">{likes.length} total</div>
              </div>
            </button>
            <button
              onClick={() => setActivityTab('comments')}
                  className={`flex-1 flex items-center justify-center gap-3 py-3 rounded-lg border transition-all ${
                activityTab === 'comments'
                  ? 'bg-blue-50 border-blue-300 text-blue-700 shadow'
                  : 'bg-white border-gray-200 text-gray-600 hover:bg-gray-50'
              }`}
            >
                  <ChatBubbleLeftIcon className="w-5 h-5" />
              <div className="text-left">
                    <div className="text-[13px] font-semibold">Comments</div>
                    <div className="text-[11px]">{comments.length} total</div>
              </div>
            </button>
          </div>

          {/* Lists */}
          {activityTab === 'likes' ? (
            likes.length === 0 ? (
              <div className="text-center py-10 text-gray-500">No likes yet</div>
            ) : (
              <div className="grid grid-cols-3 gap-1">
                {likes.map((item) => {
                  const key = item.id;
                  const isVideo = !!(item.video || item.reel);
                  const thumb = item.post?.imageUrl || item.video?.thumbnailUrl || item.reel?.thumbnailUrl || '';
                  const fallbackVideo = item.video?.videoUrl || item.reel?.videoUrl || '';
                  const likesCount = item.post?.likesCount || item.video?.likesCount || item.reel?.likesCount;
                  const displayId = item.post?.id || item.video?.id || item.reel?.id || '';
                  const ownerName = item.owner?.username || item.owner?.id || '';
                  return (
                    <div key={key} className="aspect-square relative rounded-md overflow-hidden border border-gray-200 bg-gray-100">
                      {thumb ? (
                        <img src={thumb} alt="" className="w-full h-full object-cover" onError={(e)=>{e.currentTarget.style.display='none';}} />
                      ) : isVideo && fallbackVideo ? (
                        <video src={fallbackVideo} className="w-full h-full object-cover" muted />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center">
                          <ArchiveBoxIcon className="w-6 h-6 text-gray-400" />
                        </div>
                      )}
                      {/* Top-right badges */}
                      <div className="absolute top-1 right-1 flex items-center gap-1">
                        {isVideo && (
                          <VideoCameraIcon className="w-4 h-4 text-white drop-shadow" />
                        )}
                        {typeof likesCount === 'number' && (
                          <span className="px-1.5 py-0.5 rounded text-[10px] bg-black/60 text-white leading-none">{likesCount}</span>
                        )}
                      </div>
                      {/* Bottom bar: id and owner */}
                      {(displayId || ownerName) && (
                        <div className="absolute bottom-0 left-0 right-0 bg-black/45 px-1.5 py-1 flex items-center justify-between gap-1">
                          <span className="text-[10px] text-white truncate max-w-[55%]">{displayId}</span>
                          <span className="text-[10px] text-white/90 truncate max-w-[40%] text-right">{ownerName}</span>
                        </div>
                      )}
                      <div className="absolute inset-0 bg-black/0 hover:bg-black/10 transition-colors" />
                    </div>
                  );
                })}
              </div>
            )
          ) : comments.length === 0 ? (
            <div className="text-center py-10 text-gray-500">No comments yet</div>
          ) : (
            <div className="grid grid-cols-3 gap-1">
              {comments.map((item) => {
                const key = item.id;
                const isVideo = !!(item.video || item.reel);
                const thumb = item.post?.imageUrl || item.video?.thumbnailUrl || item.reel?.thumbnailUrl || '';
                const fallbackVideo = item.video?.videoUrl || item.reel?.videoUrl || '';
                const displayId = item.post?.id || item.video?.id || item.reel?.id || '';
                const ownerName = item.owner?.username || item.owner?.id || '';
                const commentText = (item.comment || '').toString();
                return (
                  <div key={key} className="aspect-square relative rounded-md overflow-hidden border border-gray-200 bg-gray-100">
                    {thumb ? (
                      <img src={thumb} alt="" className="w-full h-full object-cover" onError={(e)=>{e.currentTarget.style.display='none';}} />
                    ) : isVideo && fallbackVideo ? (
                      <video src={fallbackVideo} className="w-full h-full object-cover" muted />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center">
                        <ArchiveBoxIcon className="w-6 h-6 text-gray-400" />
                      </div>
                    )}
                    {/* Top-right badge */}
                    <div className="absolute top-1 right-1 flex items-center gap-1">
                      {isVideo && (
                        <VideoCameraIcon className="w-4 h-4 text-white drop-shadow" />
                      )}
                      <ChatBubbleLeftIcon className="w-4 h-4 text-white drop-shadow" />
                    </div>
                    {/* Bottom overlays: id/owner and comment snippet */}
                    {(displayId || ownerName) && (
                      <div className="absolute bottom-5 left-0 right-0 bg-black/35 px-1.5 py-0.5 flex items-center justify-between gap-1">
                        <span className="text-[10px] text-white truncate max-w-[55%]">{displayId}</span>
                        <span className="text-[10px] text-white/90 truncate max-w-[40%] text-right">{ownerName}</span>
                      </div>
                    )}
                    {commentText && (
                      <div className="absolute bottom-0 left-0 right-0 bg-black/55 px-1.5 py-1 text-[10px] text-white truncate">
                        “{commentText}”
                      </div>
                    )}
                    <div className="absolute inset-0 bg-black/0 hover:bg-black/10 transition-colors" />
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    );
  };

  const renderTimeManagementSection = () => {
    const liveNow = sessionStartTime ? Math.floor((Date.now() - sessionStartTime) / 1000) : 0;
    const todayTotal = dailyTimeSpent + liveNow;
    const weekTotal = weeklyTimeSpent + liveNow;
    const grandTotal = totalTimeSpent + liveNow;
    const seriesAdjusted = last7Days.map(d => ({
      label: d.label,
      seconds: d.label === 'Today' ? d.seconds + liveNow : d.seconds
    }));
    const MAX_DAY_SEC = 24 * 60 * 60;
    const maxSec = MAX_DAY_SEC; // Scale to full 24h
    const minutesOnly = (secs) => `${Math.floor(secs / 60)}m`;
    const timeShort = (secs) => {
      const h = Math.floor(secs / 3600);
      const m = Math.floor((secs % 3600) / 60);
      if (h > 0) return `${h}h${m > 0 ? ' ' + m + 'm' : ''}`;
      return `${m}m`;
    };

    const limitMinutes = Number(timePrefs.dailyLimitMinutes) || 0;
    const limitSeconds = limitMinutes * 60;
    const progressPct = limitSeconds ? Math.min(100, Math.round((todayTotal / limitSeconds) * 100)) : 0;

    return (
      <div className="min-h-screen bg-white">
        <SectionHeader title="Time Management" />
        <div className="p-4">
          <div className="grid grid-cols-1 gap-4">
            <div className="space-y-4">
              {/* Instagram-like light card */}
              <div className="p-4 rounded-2xl bg-white border border-gray-200 shadow-sm">
                <p className="text-4xl font-bold text-gray-900 leading-tight">{minutesOnly(Math.floor(seriesAdjusted.reduce((a,b)=>a+b.seconds,0)/7))}</p>
                <p className="text-sm font-semibold text-gray-800">Daily average</p>
                <p className="mt-1 text-xs text-gray-500">Average time per day in the last week on this device.</p>
                {/* Bars */}
                <div className="mt-4 h-44 w-full flex items-end justify-between gap-2">
                  {seriesAdjusted.map((d, idx) => {
                    const h = Math.max(8, Math.round((d.seconds / maxSec) * 160));
                    const active = d.label === 'Today';
                    return (
                      <div key={idx} className="flex flex-col items-center justify-end flex-1 h-full">
                        <div className="text-[10px] text-gray-700 mb-1">{timeShort(d.seconds)}</div>
                        <div
                          className={`w-6 rounded-lg ${active ? 'bg-purple-600' : 'bg-purple-400'}`}
                          style={{ height: h }}
                          title={`${d.label}: ${formatTime(d.seconds)}`}
                        />
                        <div className="mt-2 text-[10px] text-gray-600">{d.label}</div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Manage your time card */}
              <div className="p-4 rounded-2xl border border-gray-200 bg-white shadow-sm">
                <p className="text-sm font-semibold text-gray-900 mb-3">Manage your time</p>
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-gray-800">Set reminder to take breaks</p>
                      <p className="text-xs text-gray-500">Schedule a reminder to take regular breaks</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <input
                        type="number"
                        min={0}
                        value={timePrefs.breakReminderMinutes || 0}
                        onChange={(e)=> updateTimePrefs({ breakReminderMinutes: Math.max(0, Number(e.target.value||0)) })}
                        className="w-20 px-2 py-1 border rounded text-sm"
                      />
                      <span className="text-xs text-gray-600">min</span>
                    </div>
                  </div>
                  <div className="flex items-center justify-between">
                    <div className="flex-1 pr-3">
                      <p className="text-sm text-gray-800">Set daily time limit</p>
                      <p className="text-xs text-gray-500 mb-2">Limit time on app each day</p>
                      <div className="h-2 w-full bg-gray-200 rounded-full overflow-hidden">
                        <div className={`h-full bg-indigo-500`} style={{ width: `${progressPct}%` }} />
                      </div>
                      {limitSeconds > 0 && (
                        <p className="mt-1 text-xs text-gray-500">{formatTime(todayTotal)} / {formatTime(limitSeconds)}</p>
                      )}
                    </div>
                    <div className="flex items-center gap-2">
                      <input
                        type="number"
                        min={0}
                        value={timePrefs.dailyLimitMinutes || 0}
                        onChange={(e)=> updateTimePrefs({ dailyLimitMinutes: Math.max(0, Number(e.target.value||0)) })}
                        className="w-20 px-2 py-1 border rounded text-sm"
                      />
                      <span className="text-xs text-gray-600">min</span>
                    </div>
                  </div>
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-gray-800">Notification settings</p>
                      <p className="text-xs text-gray-500">Mute push notifications from app</p>
                    </div>
                    <label className="inline-flex items-center cursor-pointer">
                      <input
                        type="checkbox"
                        checked={!!timePrefs.muteNotifications}
                        onChange={(e)=> updateTimePrefs({ muteNotifications: e.target.checked })}
                        className="sr-only peer"
                      />
                      <div className="w-11 h-6 bg-gray-200 rounded-full peer peer-checked:bg-indigo-600 relative transition-all">
                        <div className="absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full shadow transition-all peer-checked:translate-x-5" />
                      </div>
                    </label>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  };

  const [runUserSearch, { data: hideSearchData, loading: hideSearchLoading }] = useLazyQuery(SEARCH_USERS, { fetchPolicy: 'network-only' });

  const renderHideStorySection = () => {
    const isLikelyId = (val) => /^[a-fA-F0-9]{24}$/.test(val);

    const addHideId = (rawInput) => {
      // Support passing full user object for instant meta
      if (rawInput && typeof rawInput === 'object' && rawInput.id) {
        const u = rawInput;
        const resolvedId = String(u.id);
        if (!hiddenFromStory.includes(resolvedId)) {
          persistHiddenUsersMeta(prev => ({
            ...prev,
            [resolvedId]: {
              username: u.username || '',
              name: u.name || u.username || '',
              profileImage: u.profileImage || ''
            }
          }));
          const updated = [...hiddenFromStory, resolvedId];
          setHiddenFromStory(updated);
          try { localStorage.setItem('hiddenFromStory', JSON.stringify(updated)); } catch {}
        }
        setHideSearch('');
        return;
      }

      const val = String(rawInput).trim();
      if (!val) return;
      let resolvedId = val;
      // If user typed a name/username, resolve via latest search results
      if (!isLikelyId(val)) {
        const list = hideSearchData?.searchUsers || [];
        const match = list.find(u =>
          (u.username && u.username.toLowerCase() === val.toLowerCase()) ||
          (u.name && u.name.toLowerCase() === val.toLowerCase())
        ) || list.find(u =>
          (u.username && u.username.toLowerCase().includes(val.toLowerCase())) ||
          (u.name && u.name.toLowerCase().includes(val.toLowerCase()))
        );
        if (match?.id) {
          resolvedId = match.id;
          // Save immediate meta for instant UI
          persistHiddenUsersMeta(prev => ({
            ...prev,
            [resolvedId]: {
              username: match.username || '',
              name: match.name || match.username || val,
              profileImage: match.profileImage || ''
            }
          }));
        } else {
          // No immediate match: still add placeholder meta & list entry for instant display
          persistHiddenUsersMeta(prev => ({
            ...prev,
            [val]: { username: '', name: val, profileImage: '' }
          }));
          if (!hiddenFromStory.includes(val)) {
            const updated = [...hiddenFromStory, val];
            setHiddenFromStory(updated);
            try { localStorage.setItem('hiddenFromStory', JSON.stringify(updated)); } catch {}
          }
          // Trigger lookup in background; onResolve will swap to real ID silently
          runUserSearch({ variables: { searchTerm: val } });
          setHideSearch('');
          return;
        }
      }
      if (hiddenFromStory.includes(resolvedId)) return;
      const updated = [...hiddenFromStory, resolvedId];
      setHiddenFromStory(updated);
      try { localStorage.setItem('hiddenFromStory', JSON.stringify(updated)); } catch {}
      setHideSearch('');
    };
    const removeHideId = (id) => {
      const updated = hiddenFromStory.filter(x => x !== id);
      setHiddenFromStory(updated);
      try { localStorage.setItem('hiddenFromStory', JSON.stringify(updated)); } catch {}
    };
    return (
      <div className="min-h-screen bg-white">
        <SectionHeader title="Hide Your Story" subtitle={`${hiddenFromStory.length} people hidden`} />
        <div className="p-4 space-y-4">
          {/* Search/Add input */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Search username or ID</label>
            <div className="flex gap-2">
              <input
                type="text"
                placeholder="Type username or ID..."
                className="flex-1 px-3 py-2 border rounded-lg text-sm"
                value={hideSearch}
                onChange={(e)=> {
                  const val = e.target.value;
                  setHideSearch(val);
                  if (val && val.length >= 2) runUserSearch({ variables: { searchTerm: val } });
                }}
                onKeyDown={(e)=> { if (e.key === 'Enter') addHideId(hideSearch); }}
              />
              <button
                onClick={()=> addHideId(hideSearch)}
                className="px-4 py-2 bg-indigo-600 text-white rounded-lg text-sm hover:bg-indigo-700"
              >Hide</button>
            </div>
            <p className="text-xs text-gray-500 mt-1">Example: sameer, mishra, manmeet, or user ID</p>
            {/* Suggestions */}
            {hideSearch && (hideSearchLoading || hideSearchData?.searchUsers?.length > 0) && (
              <div className="mt-2 border rounded-lg overflow-hidden bg-white shadow-sm">
                {hideSearchLoading && (
                  <div className="p-2 text-xs text-gray-500">Searching…</div>
                )}
                {hideSearchData?.searchUsers?.map((u)=> {
                  const isHidden = hiddenFromStory.includes(u.id);
                  return (
                    <div
                      key={u.id}
                      className="w-full px-3 py-2 flex items-center gap-3 hover:bg-gray-50"
                    >
                      <img src={u.profileImage || ('https://ui-avatars.com/api/?name=' + encodeURIComponent(u.username || u.name || 'U'))}
                           alt="avatar" loading="lazy" className="w-9 h-9 rounded-full object-cover bg-gray-100" />
                      <div className="flex-1 min-w-0">
                        <div className="text-sm font-medium text-gray-900 truncate">{u.username || u.name}</div>
                        <div className="text-xs font-mono text-purple-700 truncate">ID: {u.id}</div>
                      </div>
                      {isHidden ? (
                        <button disabled className="px-2 py-1 text-[11px] bg-gray-100 text-gray-500 rounded">Hidden</button>
                      ) : (
                        <button onClick={()=> addHideId(u.id)} className="px-2 py-1 text-[11px] bg-indigo-600 text-white rounded hover:bg-indigo-700">Hide</button>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Hidden list */}
          {hiddenFromStory.length === 0 ? (
            <p className="text-sm text-gray-500">No one is hidden from your story.</p>
          ) : (
            <ul className="space-y-2">
              {hiddenFromStory.map((id, idx) => (
                <li key={id}>
                  <HiddenUserRow userId={id} onUnhide={()=> removeHideId(id)} onResolve={(newId)=> updateHiddenId(id, newId)} />
                </li>
              ))}
            </ul>
          )}

          {hiddenFromStory.length > 0 && (
            <div className="flex gap-2">
              <button
                onClick={()=> { setHiddenFromStory([]); try{ localStorage.setItem('hiddenFromStory', JSON.stringify([])); }catch{} }}
                className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg text-sm hover:bg-gray-200"
              >Unhide All</button>
              <button
                onClick={()=> { try{ localStorage.removeItem('hiddenFromStory'); }catch{} setHiddenFromStory([]); }}
                className="px-4 py-2 bg-red-50 text-red-700 rounded-lg text-sm hover:bg-red-100"
              >Reset</button>
            </div>
          )}
        </div>
      </div>
    );
  };

  // Row component to fetch and display real user details
  const HiddenUserRow = ({ userId, onUnhide, onResolve }) => {
    const isHexId = /^[a-fA-F0-9]{24}$/.test(userId);
    const { data: userData } = useQuery(GET_USER_INFO, { skip: !isHexId, variables: { id: userId } });
    const [runLookup, { data: lookupData }] = useLazyQuery(SEARCH_USERS, { fetchPolicy: 'network-only' });
    useEffect(() => {
      if (!isHexId) {
        runLookup({ variables: { searchTerm: userId } });
      }
    }, [isHexId, userId, runLookup]);
    const resolved = lookupData?.searchUsers?.[0];
    useEffect(() => {
      if (!isHexId && resolved?.id && typeof onResolve === 'function') {
        onResolve(resolved.id);
      }
    }, [isHexId, resolved?.id, onResolve]);
    const user = isHexId ? userData?.getUserInformation : resolved;
    // Persist resolved name and profileImage so DP appears immediately next time
    useEffect(() => {
      const key = user?.id || userId;
      if (!key) return;
      const name = user?.username || user?.name;
      const profileImage = user?.profileImage;
      if (name || profileImage) {
        persistHiddenUsersMeta(prev => ({
          ...prev,
          [key]: {
            name: name || prev[key]?.name || '',
            profileImage: profileImage || prev[key]?.profileImage || ''
          }
        }));
      }
    }, [user?.id, user?.username, user?.name, user?.profileImage, userId]);
    const meta = hiddenUsersMeta[userId] || {};
    const primaryName = meta.name || user?.name || user?.username || (!/^[a-fA-F0-9]{24}$/.test(userId) ? userId : 'User');
    const secondary = meta.username || user?.username || '';
    const avatarSrc = meta.profileImage || user?.profileImage || ('https://ui-avatars.com/api/?name=' + encodeURIComponent((primaryName || 'User')));
    return (
      <li className="p-3 bg-gray-50 rounded border border-gray-200 text-sm text-gray-700 flex items-center justify-between">
        <div className="flex items-center gap-3 min-w-0">
          <img
            src={avatarSrc}
            alt="avatar"
            loading="lazy"
            className="w-10 h-10 rounded-full object-cover bg-gray-100"
            onError={(e)=>{ e.currentTarget.src = 'https://ui-avatars.com/api/?name=' + encodeURIComponent(primaryName || 'User'); }}
          />
          <div className="min-w-0">
            <div className="font-semibold text-gray-900 truncate">{primaryName || 'User'}</div>
            {secondary && (
              <div className="text-[11px] text-gray-500 truncate">@{secondary}</div>
            )}
            <div className="text-[11px] text-gray-400">Hidden</div>
          </div>
        </div>
        <button onClick={onUnhide} className="px-3 py-1 text-xs bg-red-100 text-red-700 rounded hover:bg-red-200">Unhide</button>
      </li>
    );
  };

  // Conditional rendering based on active section
  if (activeSection === 'saved') {
    return renderSavedSection();
  }
  if (activeSection === 'archive') {
    return renderArchiveSection();
  }
  if (activeSection === 'activity') {
    return renderActivitySection();
  }
  if (activeSection === 'time') {
    return renderTimeManagementSection();
  }
  if (activeSection === 'blocked') {
    const blocked = (() => { try { return JSON.parse(localStorage.getItem('blockedUsers') || '[]'); } catch { return []; } })();
    const BlockedRow = ({ id }) => {
      const isHexId = /^[a-fA-F0-9]{24}$/.test(id);
      const { data: userData } = useQuery(GET_USER_INFO, { skip: !isHexId, variables: { id } });
      const [runLookup, { data: lookupData }] = useLazyQuery(SEARCH_USERS, { fetchPolicy: 'network-only' });
      const meta = blockedUsersMeta[id] || {};
      const primaryName = meta.name || userData?.getUserInformation?.name || userData?.getUserInformation?.username || (!isHexId ? id : 'User');
      const secondary = meta.username || userData?.getUserInformation?.username || '';
      const avatarSrc = meta.profileImage || userData?.getUserInformation?.profileImage || ('https://ui-avatars.com/api/?name=' + encodeURIComponent((primaryName || 'User')));
      useEffect(() => { if (!isHexId) runLookup({ variables: { searchTerm: id } }); }, [isHexId, id, runLookup]);
      useEffect(() => {
        const resolved = lookupData?.searchUsers?.[0] || userData?.getUserInformation;
        if (resolved?.id) {
          persistBlockedUsersMeta(prev => ({
            ...prev,
            [id]: { name: resolved.name, username: resolved.username, profileImage: resolved.profileImage }
          }));
        }
      }, [lookupData, userData, id]);
      const unblock = (userId) => {
        try {
          const list = Array.isArray(blocked) ? blocked.filter(x => x !== userId) : [];
          localStorage.setItem('blockedUsers', JSON.stringify(list));
          setActiveSection(null);
          setTimeout(() => setActiveSection('blocked'), 0);
        } catch {}
      };
      return (
        <li className="flex items-center justify-between bg-white border border-gray-200 rounded-lg p-3 text-sm">
          <div className="flex items-center gap-3 min-w-0">
            <img
              src={avatarSrc}
              alt="avatar"
              loading="lazy"
              className="w-10 h-10 rounded-full object-cover bg-gray-100"
              onError={(e)=>{ e.currentTarget.src = 'https://ui-avatars.com/api/?name=' + encodeURIComponent(primaryName || 'User'); }}
            />
            <div className="min-w-0">
              <div className="font-semibold text-gray-900 truncate">{primaryName || 'User'}</div>
              {secondary && (
                <div className="text-[11px] text-gray-500 truncate">@{secondary}</div>
              )}
              <div className="text-[11px] text-gray-400">Blocked</div>
            </div>
          </div>
          <button onClick={() => unblock(id)} className="px-3 py-1 text-xs bg-white border border-gray-300 rounded hover:bg-gray-100">Unblock</button>
        </li>
      );
    };
    return (
      <div className="min-h-screen bg-gray-50">
        <div className="bg-white border-b border-gray-200 sticky top-0 z-10">
          <div className="flex items-center p-4">
            <button onClick={() => setActiveSection(null)} className="p-2 hover:bg-gray-100 rounded-full mr-2">
              <ArrowLeftIcon className="w-5 h-5 text-gray-600" />
            </button>
            <h1 className="text-lg font-semibold text-gray-900">Blocked</h1>
          </div>
        </div>
        <div className="p-6 max-w-md mx-auto">
          {(!blocked || blocked.length === 0) ? (
            <div className="text-center py-12 bg-white rounded-lg border border-gray-200">
              <NoSymbolIcon className="w-12 h-12 text-gray-300 mx-auto mb-3" />
              <div className="text-base font-medium text-gray-900 mb-1">No blocked accounts</div>
              <div className="text-sm text-gray-500">Accounts you block will appear here</div>
            </div>
          ) : (
            <ul className="space-y-2">
              {blocked.map((id) => (
                <BlockedRow key={id} id={id} />
              ))}
            </ul>
          )}
        </div>
      </div>
    );
  }
  if (activeSection === 'hideStory') {
    return renderHideStorySection();
  }
  if (activeSection === 'privacy') {
    return renderPrivacySection();
  }

  return renderMainSettings();
};

export default Settings;

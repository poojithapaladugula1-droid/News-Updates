import { useState, useEffect } from 'react';
import axios from 'axios';
import { 
  Container, 
  Grid, 
  Card, 
  CardContent, 
  CardMedia, 
  Typography, 
  AppBar, 
  Toolbar,
  TextField,
  Box,
  IconButton,
  CardActions,
  Chip
} from '@mui/material';
import { Search as SearchIcon, Bookmark, Share } from '@mui/icons-material';
import './App.css';

function App() {
  const [news, setNews] = useState([]);
  const [search, setSearch] = useState('');
  const [bookmarks, setBookmarks] = useState([]);
  const [category, setCategory] = useState('general');
  const [currentTime, setCurrentTime] = useState(new Date());
  const API_KEY = 'f1a2a1424c2f4cd889dcc72f10d0d657';

  // Live clock update
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const categories = [
    'general',
    'business',
    'technology',
    'sports',
    'entertainment',
    'health',
    'science'
  ];

  const handleBookmark = (article) => {
    setBookmarks(prev => {
      const isBookmarked = prev.some(item => item.title === article.title);
      if (isBookmarked) {
        return prev.filter(item => item.title !== article.title);
      } else {
        return [...prev, article];
      }
    });
  };

  const handleShare = async (article) => {
    try {
      if (navigator.share) {
        await navigator.share({
          title: article.title,
          text: article.description,
          url: article.url
        });
      } else {
        await navigator.clipboard.writeText(article.url);
        alert('Link copied to clipboard!');
      }
    } catch (error) {
      console.error('Error sharing:', error);
    }
  };

  useEffect(() => {
    const fetchNews = async () => {
      try {
        const response = await axios.get(
          `https://newsapi.org/v2/top-headlines?country=us&category=${category}&apiKey=${API_KEY}`
        );
        setNews(response.data.articles);
      } catch (error) {
        console.error('Error fetching news:', error);
      }
    };

    fetchNews();
    const interval = setInterval(fetchNews, 300000); // Refresh every 5 minutes
    return () => clearInterval(interval);
  }, [category]);

  const filteredNews = news.filter(item =>
    item.title?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="app-container">
      <AppBar position="fixed" className="app-header">
        <Toolbar className="main-toolbar">
          <Box className="header-left">
            <Typography variant="h5" component="div" className="app-title">
              Fresh News
            </Typography>
            <Box className="live-time">
              <Typography variant="body2" className="date-display">
                {currentTime.toLocaleDateString('en-US', {
                  weekday: 'long',
                  year: 'numeric',
                  month: 'long',
                  day: 'numeric'
                })}
              </Typography>
              <Typography variant="h6" className="time-display">
                {currentTime.toLocaleTimeString('en-US', {
                  hour: '2-digit',
                  minute: '2-digit',
                  second: '2-digit',
                  hour12: true
                })}
              </Typography>
            </Box>
          </Box>
          <Box className="search-container">
            <SearchIcon className="search-icon" />
            <TextField
              className="search-input"
              placeholder="Search news..."
              variant="standard"
              size="small"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </Box>
        </Toolbar>
        <Toolbar className="category-toolbar">
          <Box className="categories-container">
            {categories.map((cat) => (
              <Chip
                key={cat}
                label={cat.charAt(0).toUpperCase() + cat.slice(1)}
                onClick={() => setCategory(cat)}
                className={`category-chip ${category === cat ? 'active' : ''}`}
              />
            ))}
          </Box>
        </Toolbar>
      </AppBar>
      <Toolbar />
      <Toolbar />

      <Container className="main-content">
        <Box className="content-header">
          <Typography variant="h6" className="section-title">
            {category.charAt(0).toUpperCase() + category.slice(1)} News
          </Typography>
          <Typography variant="body2" className="article-count">
            {filteredNews.length} articles
          </Typography>
        </Box>
        <Grid container spacing={3}>
          {filteredNews.map((item, index) => (
            <Grid item xs={12} sm={6} md={4} key={index}>
              <Card className="news-card">
                <CardMedia
                  component="img"
                  height="220"
                  image={item.urlToImage || 'https://via.placeholder.com/300x200'}
                  alt={item.title}
                  className="card-media"
                />
                <CardContent className="card-content">
                  <Chip 
                    label={item.source?.name || 'News'} 
                    size="small" 
                    className="source-chip"
                  />
                  <Typography variant="h6" className="news-title">
                    {item.title}
                  </Typography>
                  <Typography variant="body2" className="news-description">
                    {item.description}
                  </Typography>
                </CardContent>
                <CardActions className="card-actions">
                  <Typography variant="caption" className="news-date">
                    {new Date(item.publishedAt).toLocaleDateString('en-US', {
                      month: 'short',
                      day: 'numeric',
                      year: 'numeric'
                    })}
                  </Typography>
                  <Box className="action-buttons">
                    <IconButton 
                      size="small" 
                      onClick={() => handleBookmark(item)}
                      className={bookmarks.some(bookmark => bookmark.title === item.title) ? 'bookmarked' : ''}
                    >
                      <Bookmark />
                    </IconButton>
                    <IconButton 
                      size="small"
                      onClick={() => handleShare(item)}
                    >
                      <Share />
                    </IconButton>
                  </Box>
                </CardActions>
              </Card>
            </Grid>
          ))}
        </Grid>
      </Container>
    </div>
  );
}

export default App;
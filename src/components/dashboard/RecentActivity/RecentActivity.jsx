import {
  Paper,
  Typography,
  List,
  ListItem,
  ListItemText,
  ListItemAvatar,
  Avatar,
  Box,
} from '@mui/material'
import { Book, Person } from '@mui/icons-material'
import { format } from 'date-fns'

const RecentActivity = () => {
  const activities = [
    {
      type: 'book_issued',
      user: 'John Doe',
      book: 'The Great Gatsby',
      timestamp: new Date(),
    },
    {
      type: 'book_returned',
      user: 'Jane Smith',
      book: '1984',
      timestamp: new Date(Date.now() - 3600000),
    },
    {
      type: 'book_issued',
      user: 'Alice Johnson',
      book: 'To Kill a Mockingbird',
      timestamp: new Date(Date.now() - 7200000),
    },
    {
      type: 'book_returned',
      user: 'Bob Wilson',
      book: 'Pride and Prejudice',
      timestamp: new Date(Date.now() - 10800000),
    },
  ]

  const getActivityIcon = (type) => {
    switch (type) {
      case 'book_issued':
      case 'book_returned':
        return <Book />
      case 'user_registered':
        return <Person />
      default:
        return <Book />
    }
  }

  const getActivityText = (activity) => {
    switch (activity.type) {
      case 'book_issued':
        return `${activity.user} borrowed "${activity.book}"`
      case 'book_returned':
        return `${activity.user} returned "${activity.book}"`
      default:
        return ''
    }
  }

  return (
    <Paper sx={{ p: 2, height: '100%' }}>
      <Typography variant="h6" gutterBottom>
        Recent Activity
      </Typography>
      <Box sx={{ height: 'calc(100% - 40px)', overflow: 'auto' }}>
        <List>
          {activities.map((activity, index) => (
            <ListItem key={index}>
              <ListItemAvatar>
                <Avatar sx={{ bgcolor: 'primary.main' }}>
                  {getActivityIcon(activity.type)}
                </Avatar>
              </ListItemAvatar>
              <ListItemText
                primary={getActivityText(activity)}
                secondary={format(activity.timestamp, 'PPp')}
              />
            </ListItem>
          ))}
        </List>
      </Box>
    </Paper>
  )
}

export default RecentActivity 
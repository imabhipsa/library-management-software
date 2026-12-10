import { Grid, Button, Paper, Typography } from "@mui/material";
import {
  Add as AddIcon,
  Book as BookIcon,
  Person as PersonIcon,
  Payment as PaymentIcon,
  Bookmarks as BookshelfIcon,
} from "@mui/icons-material";
import { useNavigate } from "react-router-dom";

const QuickActions = () => {
  const navigate = useNavigate();

  const actions = [
    {
      title: "Add New Book",
      icon: <AddIcon />,
      color: "primary",
      path: "/books/add",
    },
    {
      title: "Issue Book",
      icon: <BookIcon />,
      color: "secondary",
      path: "/books/issue",
    },
    // {
    //   title: "Add User",
    //   icon: <PersonIcon />,
    //   color: "success",
    //   path: "/users/add",
    // },
    // {
    //   title: 'Add Bookcase',
    //   icon: <BookshelfIcon />,
    //   color: 'info',
    //   path: '/bookcases/add',
    // },
    // {
    //   title: 'Manage Fines',
    //   icon: <PaymentIcon />,
    //   color: 'error',
    //   path: '/fines',
    // },
  ];

  return (
    <Paper sx={{ p: 2, height: "100%" }}>
      <Typography variant="h6" gutterBottom>
        Quick Actions
      </Typography>
      <Grid container spacing={2}>
        {actions.map((action) => (
          <Grid item xs={12} key={action.title}>
            <Button
              variant="contained"
              color={action.color}
              startIcon={action.icon}
              fullWidth
              onClick={() => navigate(action.path)}
              sx={{
                py: 2,
                justifyContent: "flex-start",
                textAlign: "left",
                "& .MuiButton-startIcon": {
                  ml: 1,
                },
              }}
            >
              {action.title}
            </Button>
          </Grid>
        ))}
      </Grid>
    </Paper>
  );
};

export default QuickActions;

import {
  Drawer,
  List,
  ListItemIcon,
  ListItemText,
  ListItemButton,
  Toolbar,
  Divider,
  Collapse,
  Box,
  useTheme,
  useMediaQuery,
  Typography,
} from "@mui/material";
import {
  Dashboard as DashboardIcon,
  LibraryBooks as LibraryBooksIcon,
  People as PeopleIcon,
  Payment as PaymentIcon,
  Add as AddIcon,
  MenuBook as MenuBookIcon,
  PersonAdd,
  List as ListIcon,
  ExpandLess,
  ExpandMore,
  ViewModule as BookcaseIcon, // Changed from Bookmarks
  AccountTree as BranchIcon, // Changed from Bookmarks
  LibraryBooks as IssuedBooksIcon,
  Upload as UploadIcon,
  BarChart as AnalyticsIcon,
} from "@mui/icons-material";
import { useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { BookmarkAdd } from "@mui/icons-material";
import { BarChart } from "@mui/icons-material";

const drawerWidth = 240;

const Sidebar = ({ mobileOpen, onDrawerToggle }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const [openMenus, setOpenMenus] = useState({});
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("sm"));

  const menuItems = [
    {
      id: "dashboard",
      label: "Dashboard",
      icon: <DashboardIcon />,
      path: "/",
    },
    {
      id: "library-books",
      label: "Library Books",
      icon: <LibraryBooksIcon />,
      submenu: [
        {
          id: "books-list",
          label: "View Books",
          icon: <ListIcon />,
          path: "/books",
        },
        {
          id: "add-book",
          label: "Add Book",
          icon: <AddIcon />,
          path: "/books/add",
        },
      ],
    },
    {
      id: "seminar-books",
      label: "Seminar Books",
      icon: <MenuBookIcon />,
      submenu: [
        {
          id: "seminar-books-list",
          label: "View List",
          icon: <ListIcon />,
          path: "/seminar-books",
        },
        {
          id: "seminar-books-analytics",
          label: "Analytics",
          icon: <BarChart />,
          path: "/seminar-books/analytics",
        },
      ],
    },
    {
      id: "issue-book",
      label: "Issue a Book",
      icon: <BookmarkAdd />,
      path: "/books/issue",
    },
    {
      id: "issued-books",
      label: "Issued Books",
      icon: <IssuedBooksIcon />,
      path: "/books/issued",
    },
    {
      id: "students",
      label: "Students",
      icon: <PeopleIcon />,
      submenu: [
        {
          id: "students-list",
          label: "View Students",
          icon: <ListIcon />,
          path: "/students",
        },
        {
          id: "add-student",
          label: "Add Student",
          icon: <PersonAdd />,
          path: "/students/add",
        },
      ],
    },
    {
      id: "fines",
      label: "Fines",
      icon: <PaymentIcon />,
      path: "/fines",
    },
  ];

  const handleToggle = (menuId) => {
    setOpenMenus((prev) => ({
      ...prev,
      [menuId]: !prev[menuId],
    }));
  };

  const drawer = (
    <Box display="flex" flexDirection="column" height="100%">
      <Toolbar />
      <Divider />
      <List>
        {menuItems.map((item) => (
          <div key={item.id}>
            <ListItemButton
              selected={location.pathname === item.path}
              onClick={() => {
                if (item.submenu) {
                  handleToggle(item.id);
                } else {
                  navigate(item.path);
                  if (isMobile) {
                    onDrawerToggle();
                  }
                }
              }}
              sx={{
                "&.Mui-selected": {
                  backgroundColor: "rgba(0, 0, 0, 0.08)",
                  color: "primary.main",
                },
              }}
            >
              <ListItemIcon>{item.icon}</ListItemIcon>
              <ListItemText primary={item.label} />
              {item.submenu &&
                (openMenus[item.id] ? <ExpandLess /> : <ExpandMore />)}
            </ListItemButton>
            {item.submenu && (
              <Collapse in={openMenus[item.id]} timeout="auto" unmountOnExit>
                <List component="div" disablePadding>
                  {item.submenu.map((subItem) => (
                    <ListItemButton
                      key={subItem.id}
                      selected={location.pathname === subItem.path}
                      onClick={() => {
                        navigate(subItem.path);
                        if (isMobile) {
                          onDrawerToggle();
                        }
                      }}
                      sx={{
                        pl: 4,
                        "&.Mui-selected": {
                          backgroundColor: "rgba(0, 0, 0, 0.08)",
                          color: "primary.main",
                        },
                      }}
                    >
                      <ListItemIcon>{subItem.icon}</ListItemIcon>
                      <ListItemText primary={subItem.label} />
                    </ListItemButton>
                  ))}
                </List>
              </Collapse>
            )}
          </div>
        ))}
      </List>
      <Box mt="auto" mb={2} px={2}>
        <Box sx={{ bgcolor: "rgba(0,0,0,0.6)", borderRadius: 1, p: 1 }}>
          <Typography
            variant="body2"
            align="center"
            sx={{
              color: "#fff",
              fontWeight: 700,
              textShadow: "0 1px 4px rgba(0,0,0,0.7)",
              fontSize: 13,
            }}
          >
            © {new Date().getFullYear()} Xappsoft Technologies. All rights
            reserved.
          </Typography>
        </Box>
      </Box>
    </Box>
  );

  return (
    <Box
      component="nav"
      sx={{ width: { sm: drawerWidth }, flexShrink: { sm: 0 } }}
    >
      {/* Mobile drawer */}
      <Drawer
        variant="temporary"
        open={mobileOpen}
        onClose={onDrawerToggle}
        ModalProps={{
          keepMounted: true, // Better open performance on mobile.
        }}
        sx={{
          display: { xs: "block", sm: "none" },
          "& .MuiDrawer-paper": { width: drawerWidth, boxSizing: "border-box" },
        }}
      >
        {drawer}
      </Drawer>

      {/* Desktop drawer */}
      <Drawer
        variant="permanent"
        sx={{
          display: { xs: "none", sm: "block" },
          "& .MuiDrawer-paper": { width: drawerWidth, boxSizing: "border-box" },
        }}
        open
      >
        {drawer}
      </Drawer>
    </Box>
  );
};

export default Sidebar;

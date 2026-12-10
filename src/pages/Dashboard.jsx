import { Box, Card, CardContent, Grid, Typography } from "@mui/material";
import { useEffect, useState } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import QuickActions from "../components/dashboard/QuickActions/QuickActions";
import Stats from "../components/dashboard/Stats/Stats";
import { bookService } from "../services/bookService";

const ChartCard = ({ title, data, dataKey }) => (
  <Grid item xs={12} md={6}>
    <Card sx={{ mb: 4 }}>
      <CardContent>
        <Typography variant="h6" gutterBottom>
          {title}
        </Typography>
        <Box sx={{ width: "100%", height: 400 }}>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={data}
              margin={{ top: 20, right: 30, left: 20, bottom: 70 }}
            >
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis
                dataKey={dataKey}
                interval={0}
                angle={-45}
                textAnchor="end"
                height={70}
                tick={{ fontSize: 12 }}
              />
              <YAxis allowDecimals={false} />
              <Tooltip />
              <Legend />
              <Bar
                name="Number of Books"
                dataKey="count"
                fill="#1976d2"
                radius={[4, 4, 0, 0]}
              />
            </BarChart>
          </ResponsiveContainer>
        </Box>
      </CardContent>
    </Card>
  </Grid>
);

const conditionColors = {
  Good: "#4caf50", // Green
  Damage: "#f44336", // Red
  "Money Paid": "#ff9800", // Orange
  Lost: "#9c27b0", // Purple
};

const Dashboard = () => {
  const [matrixData, setMatrixData] = useState([]);
  const [conditions, setConditions] = useState([]);
  const [categoryCountData, setCategoryCountData] = useState([]);
  const [conditionCountData, setConditionCountData] = useState([]);

  useEffect(() => {
    Promise.all([
      bookService.getBookCategoryCount(),
      bookService.getBookConditionsCount(),
    ])
      .then(([categoryCounts, conditionCounts]) => {
        setCategoryCountData(
          Object.entries(categoryCounts).map(([category, count]) => ({
            category: category.charAt(0).toUpperCase() + category.slice(1),
            count,
          }))
        );
        setConditionCountData(
          Object.entries(conditionCounts).map(([condition, count]) => ({
            condition: condition.charAt(0).toUpperCase() + condition.slice(1),
            count,
          }))
        );
      })
      .catch(() => {
        setCategoryCountData([]);
        setConditionCountData([]);
      });
  }, []);
  useEffect(() => {
    bookService.getCategoryConditionMatrix().then((data) => {
      setMatrixData(data);
      // Dynamically extract all condition keys (excluding 'category')
      if (data.length > 0) {
        const conds = Object.keys(data[0]).filter((k) => k !== "category");
        setConditions(conds);
      }
    });
  }, []);

  return (
    <Grid container spacing={3}>
      <Grid item xs={12}>
        <Stats />
      </Grid>
      <Grid item xs={12} md={8}>
        <Card sx={{ mb: 4 }}>
          <CardContent>
            <Typography variant="h6" gutterBottom>
              Books by Category & Condition
            </Typography>
            <Box sx={{ width: "100%", height: 400 }}>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={matrixData}
                  margin={{ top: 20, right: 30, left: 20, bottom: 70 }}
                >
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis
                    dataKey="category"
                    interval={0}
                    angle={-45}
                    textAnchor="end"
                    height={70}
                    tick={{ fontSize: 12 }}
                  />
                  <YAxis allowDecimals={false} />
                  <Tooltip />
                  <Legend />
                  {conditions.map((cond, idx) => (
                    <Bar
                      key={cond}
                      name={cond}
                      dataKey={cond}
                      fill={conditionColors[cond] || "#1976d2"}
                      radius={[4, 4, 0, 0]}
                    />
                  ))}
                </BarChart>
              </ResponsiveContainer>
            </Box>
          </CardContent>
        </Card>
      </Grid>
      <Grid item xs={12} md={4}>
        <QuickActions />
      </Grid>
      <ChartCard
        title="Books by Category"
        data={categoryCountData}
        dataKey="category"
      />
      <ChartCard
        title="Books by Condition"
        data={conditionCountData}
        dataKey="condition"
      />
    </Grid>
  );
};

export default Dashboard;

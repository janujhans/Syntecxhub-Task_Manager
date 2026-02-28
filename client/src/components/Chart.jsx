import React from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

export const Chart = ({ data }) => {
  return (
    <ResponsiveContainer width={"100%"} height={420}>
      <BarChart width={150} height={40} data={data}>
        <XAxis dataKey='name' />
        <YAxis allowDecimals={false} />
        <Tooltip
          cursor={false}
          contentStyle={{ textTransform: "capitalize" }}
        />
        <CartesianGrid strokeDasharray='3 3' />
        <Bar
          dataKey='total'
          fill='#10B981'
          radius={[8, 8, 0, 0]}
          animationDuration={900}
          animationEasing='ease-in-out'
          isAnimationActive
        />
      </BarChart>
    </ResponsiveContainer>
  );
};

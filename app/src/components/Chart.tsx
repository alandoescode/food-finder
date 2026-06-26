import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
} from 'chart.js';
import { Line } from 'react-chartjs-2';
import { faker } from '@faker-js/faker';
import type { Product } from './ProductTile.tsx';
import { useState } from 'react';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend
);

const options = {
  responsive: true,
  maintainAspectRatio: false,
  plugins: {
    legend: {
      position: 'top' as const,
    },
    title: {
      display: false,
    },
  },
  
};



const defaultChartColors = [
  [12, 76, 54],   // Red/Orange
  [52, 76, 54],   // Yellow
  [142, 70, 41],  // Green
  [175, 70, 45],  // Teal 
  [200, 76, 54],  // Light Blue
  [225, 84, 49],  // Royal Blue 
  [270, 60, 50],  // Medium Violet 
  [302, 40, 55],  // Pink/Magenta
  [313, 70, 41],  // Purple
  [0, 0, 10]      // Black
];


const labels: {[key: string]: string[]} = {
  "year": ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'],
  "month": [], //dynamic dates
  "week": ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']
};

for (let i = 29; i >= 0; i--) {
  const d = new Date
  d.setDate(d.getDate() - i)
  labels["month"]!.push(d.toLocaleString('en-US', { month: "short", day: "numeric" }))
}

export default function Chart({ products, mainProduct = null }: { products: Product[], mainProduct?: Product | null }) {
  const [chartRange, setChartRange] = useState<string>("week")

  const date = new Date
  const shiftAmount = (chartRange == 'week') ? date.getDay() + 1 //labels[chartRange]!.length - date.getDay()
    : (chartRange == 'month') ? 0
    : date.getMonth() + 1 //labels[chartRange]!.length - date.getMonth() -1

  const rotated = labels[chartRange]!.slice(shiftAmount).concat(labels[chartRange]!.slice(0, shiftAmount));
  
  //console.log(rotated)

  const data = {
      labels: rotated,
      datasets: 
        products && products.length > 0 ? products.map((product, index) => {
          // const dataPoints = rotated.map((time) => {
          //   const priceEntry = product.prices.find(p =>
          //     (chartRange == 'week') ? (new Date(p.time)).getDay() === labels[chartRange]!.indexOf(time)
          //     : (chartRange == 'month') ? (new Date(p.time)).toLocaleString('en-US', { month: "short", day: "numeric" }) === time
          //     : (new Date(p.time)).getMonth() === labels[chartRange]!.indexOf(time)
          //   )
          //   console.log(labels[chartRange]!.indexOf(time))
            
          //   return priceEntry ? parseFloat(priceEntry.price) : null
          // })
          // console.log(dataPoints)


          const priceMap = new Map<string, number>();

          product.prices.forEach(p => {
            if (p) {
              const date = new Date(p.time);

              let key;

              if (chartRange === 'week') {
                key = (Math.floor((Date.now() - date.getTime()) / (1000*60*60*24))) < 6 ? date.getDay().toString() : null // 0–6
                // console.log(Math.floor((Date.now() - date.getTime()) / (1000*60*60*24)), date.getDay().toString(), date)
              } else if (chartRange === 'month') {
                key = date.toLocaleString('en-US', { month: "short", day: "numeric" });
              } else {
                key = date.getMonth().toString(); // 0–11
              }

              key && priceMap.set(key, parseFloat(p.price));
            }
          })

          // product.prices.forEach(p => {
          //   const date = new Date(p.time);

          //   let key;

          //   if (chartRange === 'week') {
          //     key = date.getDay().toString(); // 0–6
          //   } else if (chartRange === 'month') {
          //     key = date.toLocaleString('en-US', { month: "short", day: "numeric" });
          //   } else {
          //     key = date.getMonth().toString(); // 0–11
          //   }

          //   priceMap.set(key, parseFloat(p.price));
          // });

          let dataPoints: Array<number | null> = []
          let chartColors: number[][] = []
          rotated.forEach((day) => {
            const key =
              chartRange === 'week' || chartRange === 'year'
                ? labels[chartRange]!.indexOf(day).toString()
                : day;
            // console.log(labels, weekDay, key, priceMap)

            dataPoints.push(priceMap.get(key) ?? null)
            
            if (!mainProduct) {
              chartColors = defaultChartColors
            }

            if ( (product.id == mainProduct?.id) && (product.store_id == mainProduct.store_id) ) {
              chartColors.push([12, 76, 54])
            } else {
              chartColors.push([0, 0, 10])
            }
          })
          // const dataPoints = rotated.map((day) => {
          //   const key =
          //     chartRange === 'week' || chartRange === 'year'
          //       ? labels[chartRange]!.indexOf(day).toString()
          //       : day;
          //   // console.log(labels, weekDay, key, priceMap)
          //   return priceMap.get(key) ?? null; 
          // });

          
          // console.log(priceMap)
          return {
              label: product.name,
              data: dataPoints,
              borderColor: `hsl(${chartColors[index]![0]}, ${chartColors[index]![1]}%, ${chartColors[index]![2]}%)`,
              backgroundColor: `hsl(${chartColors[index]![0]}, ${chartColors[index]![1]!-5}%, ${chartColors[index]![2]!+10}%)`,
              spanGaps: true,
          }
        }) : [ //fallback to fake data lol
                {
                label: 'Dataset 1',
                data: labels["year"]!.map(() => faker.number.int({ min: -1000, max: 1000 })),
                borderColor: 'rgb(255, 99, 132)',
                backgroundColor: 'rgba(255, 99, 132, 0.5)',
                },
                {
                label: 'Dataset 2',
                data: labels["year"]!.map(() => faker.number.int({ min: -1000, max: 1000 })),
                borderColor: 'rgb(53, 162, 235)',
                backgroundColor: 'rgba(53, 162, 235, 0.5)',
                },
              ]
  };

  return (
    <div className='price-chart-container'>
      <div className='chart-button-container'>
        <button onClick={() => setChartRange("week")}>week</button>
        <button onClick={() => setChartRange("month")}>month</button>
        <button onClick={() => setChartRange("year")}>year</button>
      </div>
      <Line className="price-chart" options={options} data={data} updateMode='active'/>
    </div>
  )
}
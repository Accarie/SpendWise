// import React, { useEffect, useState } from 'react';
// import { 
//   View, 
//   Text, 
//   StyleSheet, 
//   ScrollView,
//   Dimensions,
//   ActivityIndicator
// } from 'react-native';
// import { useExpenses, Expense } from '@/context/ExpenseContext';
// import { SafeAreaView } from 'react-native-safe-area-context';
// import { BarChart, PieChart } from 'react-native-chart-kit';

// const screenWidth = Dimensions.get('window').width;

// // Fixed: Add index signature to CATEGORY_COLORS
// const CATEGORY_COLORS: { [key: string]: string } = {
//   'Food': '#FF6384',
//   'Shopping': '#36A2EB',
//   'Housing': '#FFCE56',
//   'Transportation': '#4BC0C0',
//   'Entertainment': '#9966FF',
//   'Utilities': '#FF9F40',
//   'Income': '#47C479',
//   'Other': '#A0A0A0'
// };

// export default function StatsScreen() {
//   const { expenses, isLoading, fetchExpenses } = useExpenses();
//   const [categoryData, setCategoryData] = useState<any[]>([]);
//   const [monthlyData, setMonthlyData] = useState<any>({
//     labels: [],
//     datasets: [{ data: [] }]
//   });

//   useEffect(() => {
//     fetchExpenses();
//   }, []);

//   useEffect(() => {
//     if (expenses.length > 0) {
//       const categoryTotals: Record<string, number> = {};
      
//       expenses.forEach((expense) => {
//         const category = expense.category || 'Other';
//         if (!categoryTotals[category]) {
//           categoryTotals[category] = 0;
//         }
//         categoryTotals[category] += expense.amount ?? 0;
//       });

//       const pieData = Object.keys(categoryTotals).map((category) => {
//         const color = CATEGORY_COLORS[category] || '#A0A0A0';
//         return {
//           name: category,
//           amount: categoryTotals[category],
//           color,
//           legendFontColor: '#7F7F7F',
//           legendFontSize: 12
//         };
//       });

//       setCategoryData(pieData);

//       const monthlyTotals: Record<string, number> = {};
//       const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
      
//       expenses.forEach((expense) => {
//         const date = new Date(expense.date);
//         const monthYear = months[date.getMonth()];
        
//         if (!monthlyTotals[monthYear]) {
//           monthlyTotals[monthYear] = 0;
//         }
//         monthlyTotals[monthYear] += expense.amount ?? 0;
//       });

//       const sortedMonths = Object.keys(monthlyTotals).sort((a, b) => {
//         return months.indexOf(a) - months.indexOf(b);
//       });

//       setMonthlyData({
//         labels: sortedMonths,
//         datasets: [
//           {
//             data: sortedMonths.map(month => monthlyTotals[month])
//           }
//         ]
//       });
//     }
//   }, [expenses]);

//   const chartConfig = {
//     backgroundGradientFrom: '#FFFFFF',
//     backgroundGradientTo: '#FFFFFF',
//     color: (opacity = 1) => `rgba(51, 102, 255, ${opacity})`,
//     strokeWidth: 2,
//     barPercentage: 0.5,
//     useShadowColorFromDataset: false,
//     decimalPlaces: 0,
//     labelColor: (opacity = 1) => `rgba(26, 33, 56, ${opacity})`,
//   };

//   const formatCurrency = (amount: number) => {
//     return `$${amount.toFixed(2)}`;
//   };

//   return (
//     <SafeAreaView style={styles.safeArea} edges={['top']}>
//       <ScrollView style={styles.container}>
//         <View style={styles.header}>
//           <Text style={styles.title}>Expense Statistics</Text>
//           <Text style={styles.subtitle}>View insights about your spending</Text>
//         </View>

//         {isLoading ? (
//           <View style={styles.loadingContainer}>
//             <ActivityIndicator size="large" color="#3366FF" />
//           </View>
//         ) : expenses.length === 0 ? (
//           <View style={styles.emptyContainer}>
//             <Text style={styles.emptyText}>No expenses data available</Text>
//             <Text style={styles.emptySubtext}>
//               Add expenses to see your statistics
//             </Text>
//           </View>
//         ) : (
//           <>
//             <View style={styles.chartCard}>
//               <Text style={styles.chartTitle}>Spending by Category</Text>
//               <View style={styles.pieChartContainer}>
//                 <PieChart
//                   data={categoryData}
//                   width={screenWidth - 64}
//                   height={220}
//                   chartConfig={chartConfig}
//                   accessor="amount"
//                   backgroundColor="transparent"
//                   paddingLeft="0"
//                   absolute
//                 />
//               </View>
//             </View>

//             <View style={styles.chartCard}>
//               <Text style={styles.chartTitle}>Monthly Expenses</Text>
//               <BarChart
//                 data={monthlyData}
//                 width={screenWidth - 32}
//                 height={220}
//                 chartConfig={chartConfig}
//                 verticalLabelRotation={0}
//                 fromZero
//                 showValuesOnTopOfBars
//                 style={styles.barChart}
//               />
//             </View>

//             <View style={styles.summaryCard}>
//               <Text style={styles.summaryTitle}>Category Breakdown</Text>
//               {categoryData.map((item, index) => (
//                 <View key={index} style={styles.categorySummaryItem}>
//                   <View style={styles.categoryNameContainer}>
//                     <View 
//                       style={[
//                         styles.categoryColorIndicator, 
//                         { backgroundColor: item.color }
//                       ]} 
//                     />
//                     <Text style={styles.categoryName}>{item.name}</Text>
//                   </View>
//                   <Text style={styles.categoryAmount}>
//                     {formatCurrency(item.amount)}
//                   </Text>
//                 </View>
//               ))}
//             </View>
//           </>
//         )}
//       </ScrollView>
//     </SafeAreaView>
//   );
// }

// const styles = StyleSheet.create({
//   safeArea: {
//     flex: 1,
//     backgroundColor: '#F5F7FA',
//   },
//   container: {
//     flex: 1,
//     padding: 16,
//   },
//   header: {
//     marginBottom: 24,
//   },
//   title: {
//     fontFamily: 'Inter-Bold',
//     fontSize: 24,
//     color: '#1A2138',
//     marginBottom: 8,
//   },
//   subtitle: {
//     fontFamily: 'Inter-Regular',
//     fontSize: 16,
//     color: '#5C6070',
//   },
//   loadingContainer: {
//     flex: 1,
//     justifyContent: 'center',
//     alignItems: 'center',
//     paddingVertical: 100,
//   },
//   emptyContainer: {
//     justifyContent: 'center',
//     alignItems: 'center',
//     paddingVertical: 100,
//   },
//   emptyText: {
//     fontFamily: 'Inter-Medium',
//     fontSize: 18,
//     color: '#1A2138',
//     marginBottom: 8,
//   },
//   emptySubtext: {
//     fontFamily: 'Inter-Regular',
//     fontSize: 14,
//     color: '#5C6070',
//   },
//   chartCard: {
//     backgroundColor: '#FFFFFF',
//     borderRadius: 16,
//     padding: 16,
//     marginBottom: 24,
//     shadowColor: '#000',
//     shadowOffset: { width: 0, height: 2 },
//     shadowOpacity: 0.05,
//     shadowRadius: 8,
//     elevation: 2,
//   },
//   chartTitle: {
//     fontFamily: 'Inter-Bold',
//     fontSize: 18,
//     color: '#1A2138',
//     marginBottom: 16,
//   },
//   pieChartContainer: {
//     alignItems: 'center',
//     justifyContent: 'center',
//   },
//   barChart: {
//     marginVertical: 8,
//     borderRadius: 16,
//   },
//   summaryCard: {
//     backgroundColor: '#FFFFFF',
//     borderRadius: 16,
//     padding: 16,
//     marginBottom: 24,
//     shadowColor: '#000',
//     shadowOffset: { width: 0, height: 2 },
//     shadowOpacity: 0.05,
//     shadowRadius: 8,
//     elevation: 2,
//   },
//   summaryTitle: {
//     fontFamily: 'Inter-Bold',
//     fontSize: 18,
//     color: '#1A2138',
//     marginBottom: 16,
//   },
//   categorySummaryItem: {
//     flexDirection: 'row',
//     justifyContent: 'space-between',
//     alignItems: 'center',
//     paddingVertical: 8,
//     borderBottomWidth: 1,
//     borderBottomColor: '#F0F4FF',
//   },
//   categoryNameContainer: {
//     flexDirection: 'row',
//     alignItems: 'center',
//   },
//   categoryColorIndicator: {
//     width: 12,
//     height: 12,
//     borderRadius: 6,
//     marginRight: 8,
//   },
//   categoryName: {
//     fontFamily: 'Inter-Medium',
//     fontSize: 14,
//     color: '#1A2138',
//   },
//   categoryAmount: {
//     fontFamily: 'Inter-Bold',
//     fontSize: 14,
//     color: '#1A2138',
//   },
// });

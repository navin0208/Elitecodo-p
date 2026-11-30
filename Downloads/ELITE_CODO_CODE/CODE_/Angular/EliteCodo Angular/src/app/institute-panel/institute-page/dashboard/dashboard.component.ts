import { ecToken } from 'src/app/ui/ec-chart';
import { Component, ElementRef, inject, OnInit, ViewChild } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { HttpmethodsService } from 'src/app/share-services/httpMethodService/httpmethods.service';
import { NotificationService } from 'src/app/share-services/NotificationService/notification.service';
import { dashboardCountAPI } from 'src/app/shared/allURL';
import ChartDataLabels from 'chartjs-plugin-datalabels';
import * as echarts from 'echarts';

import {
  Chart,
  LineController,
  LineElement,
  BarController,
  BarElement,
  DoughnutController,
  ArcElement,
  PieController,
  CategoryScale,
  LinearScale,
  PointElement,
  Legend,
  Title,
  Tooltip
} from 'chart.js';
// Register Chart.js components
Chart.register(
  LineController,
  LineElement,
  BarController,
  BarElement,
  DoughnutController,
  ArcElement,
  PieController,
  CategoryScale,
  LinearScale,
  PointElement,
  Legend,
  Title,
  Tooltip
);
Chart.register(ChartDataLabels); // Register the plugin with Chart.js

interface Sale {
  id: number;
  date: string;
  customer: string;
  product: string;
  amount: number;
  status: string;
  growth: number;
}

@Component({
  selector: 'app-dashboard',
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.scss', '../../../../assets/css/form.css']
})
export class DashboardComponent implements OnInit {

  testGenerate = {
    teacher: 520,
    student: 650
  }
  initTestsChart(): void {
    const chartDom = document.getElementById('testsGeneratedChart');
    if (!chartDom) return;

    const myChart = echarts.init(chartDom);

    const option = {
      title: {
        text: '',
        textStyle: {
          fontSize: 16,
          fontWeight: 'normal',
          color: '#333'
        },
        left: 'center',
        top: 0
      },
      tooltip: {
        trigger: 'axis',
        axisPointer: {
          type: 'shadow'
        },
        formatter: function (params: any) {
          const dataIndex = params[0].dataIndex;
          const categoryName = params[0].name;
          const value = params[0].value;

          return `
              <div style="padding: 8px;">
                <div style="font-weight: bold; margin-bottom: 5px;">${categoryName}</div>
                <div style="display: flex; align-items: center;">
                  <span style="display: inline-block; width: 10px; height: 10px; border-radius: 50%; 
                    background-color: ${params[0].color}; margin-right: 6px;"></span>
                  <span>Tests Generated: ${value}</span>
                </div>
              </div>
            `;
        },
        backgroundColor: 'rgba(255, 255, 255, 0.95)',
        borderColor: '#eee',
        borderWidth: 1,
        padding: 0,
        textStyle: {
          color: '#333'
        },
        extraCssText: 'box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1); border-radius: 8px;'
      },
      grid: {
        left: '5%',
        right: '5%',
        bottom: '10%',
        top: '15%',
        containLabel: true
      },
      xAxis: {
        type: 'category',
        data: ['Teachers', 'Students'],
        axisLine: {
          lineStyle: {
            color: '#ddd'
          }
        },
        axisTick: {
          alignWithLabel: true,
          lineStyle: {
            color: '#ddd'
          }
        },
        axisLabel: {
          fontSize: 12,
          color: '#666',
          interval: 0,
          rotate: 0
        }
      },
      yAxis: {
        type: 'value',
        name: 'Number of Tests',
        nameTextStyle: {
          color: '#999',
          fontSize: 12,
          padding: [0, 0, 0, 5]
        },
        splitLine: {
          lineStyle: {
            color: '#f1f1f1',
            type: 'dashed'
          }
        },
        axisLine: {
          show: false
        },
        axisTick: {
          show: false
        },
        axisLabel: {
          color: '#999',
          fontSize: 11
        }
      },
      series: [
        {
          type: 'bar',
          data: [
            {
              value: this.testGenerate.teacher,
              itemStyle: {
                color: ecToken('--ec-accent-soft-2'),
                borderRadius: [8, 8, 0, 0]
              }
            },
            {
              value: this.testGenerate.student,
              itemStyle: {
                color: ecToken('--ec-accent'),
                borderRadius: [8, 8, 0, 0]
              }
            }
          ],
          barWidth: '60%',
          showBackground: true,
          backgroundStyle: {
            color: 'rgba(220, 220, 220, 0.2)',
            borderRadius: [8, 8, 0, 0]
          },
          label: {
            show: true,
            position: 'top',
            fontSize: 14,
            fontWeight: 'bold',
            color: '#555',
            formatter: '{c}'
          },
          emphasis: {
            itemStyle: {
              shadowBlur: 10,
              shadowColor: 'rgba(0, 0, 0, 0.1)'
            }
          },
          animationDuration: 1500,
          animationEasing: 'elasticOut'
        }
      ]
    };

    myChart.setOption(option);

    // Handle resize
    window.addEventListener('resize', () => {
      if (myChart) {
        myChart.resize();
      }
    });
  }













  http = inject(HttpmethodsService)
  notificationService = inject(NotificationService)
  ActivateRoute = inject(ActivatedRoute)
  router = inject(Router)
  dashboardCountList: any = [];
  charts: any = {};
  currentDate = new Date();
  selectedPeriod: 'monthly' | 'quarterly' | 'yearly' = 'monthly';
  searchTerm: string = '';
  currentPage: number = 1;
  Math = Math; // Make Math available in template
  @ViewChild('testsChart') chartElement!: ElementRef;

  itemsPerPage = 5; // Number of items per page
  paginatedSales: Sale[] = []; // Explicitly type the property

  userStats: any;
  //  = [
  //   {
  //     title: 'Total Teachers',
  //     bgClass: 'gradient-blue',
  //     total: 12458,
  //     active: 10234,
  //     inactive: 2224,
  //     icon: 'fas fa-users',
  //     trend: 12.5
  //   },
  //   {
  //     title: 'Total Students',
  //     bgClass: 'gradient-purple',
  //     total: 8965,
  //     active: 7845,
  //     inactive: 1120,
  //     icon: 'fas fa-user-graduate',
  //     trend: -5.2
  //   },
  //   {
  //     title: 'Total Parents',
  //     bgClass: 'gradient-green',
  //     total: 2458,
  //     active: 2100,
  //     inactive: 358,
  //     icon: 'fas fa-chalkboard-teacher',
  //     trend: 8.7
  //   },
  //   {
  //     title: 'Active Institution',
  //     bgClass: 'gradient-orange',
  //     total: 1035,
  //     active: 289,
  //     inactive: 746,
  //     icon: 'fas fa-school',
  //     trend: 15.3
  //   }
  // ];

  activationCards = [
    {
      title: 'Teachers Activations',
      count: 1234,
      icon: 'fas fa-chalkboard-teacher',
      colorClass: 'text-white',
      bgClass: 'bg-blue'
    },
    {
      title: 'Students Activations',
      count: 5678,
      icon: 'fas fa-user-graduate',
      colorClass: 'text-white',
      bgClass: 'bg-green'
    },
    {
      title: 'Institutions Activations',
      count: 891,
      icon: 'fas fa-school',
      colorClass: 'text-white',
      bgClass: 'bg-purple'
    },
    {
      title: 'Parents Activations',
      count: 2345,
      icon: 'fas fa-users',
      colorClass: 'text-white',
      bgClass: 'bg-orange'
    }
  ];

  expiringUsers = [
    {
      name: 'John Smith High School',
      role: 'School Admin',
      daysLeft: 5
    },
    {
      name: 'Sarah Johnson',
      role: 'Teacher',
      daysLeft: 3
    },
    {
      name: 'Central Academy',
      role: 'Institution',
      daysLeft: 6
    },
    {
      name: 'Robert Wilson',
      role: 'Department Head',
      daysLeft: 2
    }
  ];

  salesData = [
    {
      id: 1,
      date: '2024-03-15',
      customer: 'Acme Corp',
      product: 'Enterprise License',
      amount: 1299.99,
      status: 'completed',
      growth: 15.5
    },
    {
      id: 2,
      date: '2024-03-14',
      customer: 'TechStart Inc',
      product: 'Basic License',
      amount: 499.99,
      status: 'pending',
      growth: -5.2
    },
    {
      id: 3,
      date: '2024-03-14',
      customer: 'Global Solutions',
      product: 'Premium Package',
      amount: 899.99,
      status: 'completed',
      growth: 8.7
    },
    {
      id: 4,
      date: '2024-03-13',
      customer: 'Digital Dreams',
      product: 'Enterprise License',
      amount: 1499.99,
      status: 'failed',
      growth: -12.3
    },
    {
      id: 5,
      date: '2024-03-13',
      customer: 'Innovation Labs',
      product: 'Basic License',
      amount: 399.99,
      status: 'completed',
      growth: 6.8
    },
    {
      id: 6,
      date: '2024-03-15',
      customer: 'Sk Shubham',
      product: 'Enterprise License',
      amount: 1299.99,
      status: 'completed',
      growth: 15.5
    },
    {
      id: 7,
      date: '2024-03-14',
      customer: 'Sk Shubham',
      product: 'Basic License',
      amount: 499.99,
      status: 'pending',
      growth: -5.2
    },
    {
      id: 8,
      date: '2024-03-14',
      customer: 'Sk Shubham',
      product: 'Premium Package',
      amount: 899.99,
      status: 'completed',
      growth: 8.7
    },
    {
      id: 9,
      date: '2024-03-13',
      customer: 'Sk Shubham',
      product: 'Enterprise License',
      amount: 1499.99,
      status: 'failed',
      growth: -12.3
    },
    {
      id: 10,
      date: '2024-03-13',
      customer: 'Sk Shubham',
      product: 'Basic License',
      amount: 399.99,
      status: 'completed',
      growth: 6.8
    }
  ]

  notSHown = false;

  readonly titleToRouteMap: { [key: string]: string } = {
    'Total admin': '/institute/layout-institute/admin-management',
    'Total Teachers': '/institute/layout-institute/teacher-management',
    'Total Parents': '/institute/layout-institute/student-management',
    'Total Students': '/institute/layout-institute/student-management',
    'Total Institutions': '/institute/layout-institute/Institution-management'
  };

  ngOnInit() {
    this.allUserForCount();
    this.updatePagination();
    this.initTestsChart();

  }

  get filteredSales() {
    return this.salesData.filter(sale =>
      Object.values(sale).some((value: any) =>
        value.toString().toLowerCase().includes(this.searchTerm.toLowerCase())
      )
    );
  }

  updatePagination() {
    const startIndex = (this.currentPage - 1) * this.itemsPerPage;
    const endIndex = startIndex + this.itemsPerPage;
    this.paginatedSales = this.salesData.slice(startIndex, endIndex);
  }

  prevPage() {
    if (this.currentPage > 1) {
      this.currentPage--;
      this.updatePagination();
    }
  }

  navigateTo(title: string): void {
    const route = this.titleToRouteMap[title];
    if (route) {
      this.router.navigate([route]);
    }
  }
  nextPage() {
    if (this.currentPage < Math.ceil(this.salesData.length / this.itemsPerPage)) {
      this.currentPage++;
      this.updatePagination();
    }
  }
  getRandomGradient(): string {
    const gradients = ['gradient-blue', 'gradient-purple', 'gradient-green', 'gradient-orange'];
    return gradients[Math.floor(Math.random() * gradients.length)];
  }

  allUserForCount() {
    this.http.getRequest(`api/auth/getUserStats/${sessionStorage.getItem('instituteId')}`).subscribe((response: any) => {
      console.log({ allUserForCount: response });
      this.userStats = response.slice(0, 3);;
    })
  }



  // Add methods to update charts when data changes
  updateCharts(newData: any) {
    // Update each chart with new data
    Object.keys(this.charts).forEach(chartKey => {
      if (this.charts[chartKey] && newData[chartKey]) {
        this.charts[chartKey].data = newData[chartKey];
        this.charts[chartKey].update();
      }
    });
  }

  // Clean up charts on component destroy
  ngOnDestroy() {
    Object.values(this.charts).forEach((chart: any) => {
      if (chart) {
        chart.destroy();
      }
    });
  }



  // getAllDashbordCount() {
  //   this.http.getRequest(dashboardCountAPI).subscribe(
  //     (res: any) => {
  //       console.log({ res });
  //       this.dashboardCountList = res || 0;
  //     })
  // }

}

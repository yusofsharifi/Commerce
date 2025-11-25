import prisma from "../prisma";
import bcrypt from "bcryptjs";

async function main() {
  console.log("Seeding database...");

  // Create default admin user
  const adminUser = await prisma.user.findUnique({
    where: { username: "admin" },
  });
  if (!adminUser) {
    const hash = await bcrypt.hash("admin123", 10);
    await prisma.user.create({
      data: {
        username: "admin",
        email: "admin@system.com",
        password: hash,
        fullName: "مدیر سیستم",
        role: "admin",
        isActive: true,
      },
    });
    console.log("✓ Created admin user: admin / admin123");
  }

  // Create demo manager user
  const manager = await prisma.user.findUnique({
    where: { username: "manager" },
  });
  if (!manager) {
    const hash = await bcrypt.hash("manager123", 10);
    await prisma.user.create({
      data: {
        username: "manager",
        email: "manager@system.com",
        password: hash,
        fullName: "مدیر بخش",
        role: "manager",
        department: "فروش",
        position: "سرپرست",
        isActive: true,
      },
    });
    console.log("✓ Created manager user: manager / manager123");
  }

  // Create demo user
  const demoUser = await prisma.user.findUnique({
    where: { username: "user" },
  });
  if (!demoUser) {
    const hash = await bcrypt.hash("user123", 10);
    await prisma.user.create({
      data: {
        username: "user",
        email: "user@system.com",
        password: hash,
        fullName: "کاربر عادی",
        role: "user",
        department: "فروش",
        position: "کارمند",
        isActive: true,
      },
    });
    console.log("✓ Created user account: user / user123");
  }

  // Create roles
  const adminRole = await prisma.role.findUnique({
    where: { name: "مدیر سیستم" },
  });
  if (!adminRole) {
    await prisma.role.create({
      data: {
        name: "مدیر سیستم",
        description: "دسترسی کامل به سیستم",
        permissions: JSON.stringify([
          "users.view",
          "users.create",
          "users.edit",
          "users.delete",
          "roles.view",
          "roles.create",
          "roles.edit",
          "roles.delete",
          "departments.view",
          "departments.create",
          "departments.edit",
          "departments.delete",
          "sales.view",
          "sales.create",
          "inventory.view",
          "inventory.manage",
          "accounting.view",
          "accounting.manage",
          "reports.view",
        ]),
        isActive: true,
      },
    });
    console.log("✓ Created admin role");
  }

  const managerRole = await prisma.role.findUnique({
    where: { name: "مدیر بخش" },
  });
  if (!managerRole) {
    await prisma.role.create({
      data: {
        name: "مدیر بخش",
        description: "دسترسی محدود به بخش خود",
        permissions: JSON.stringify([
          "users.view",
          "sales.view",
          "sales.create",
          "inventory.view",
          "reports.view",
        ]),
        isActive: true,
      },
    });
    console.log("�� Created manager role");
  }

  const userRole = await prisma.role.findUnique({
    where: { name: "کاربر عادی" },
  });
  if (!userRole) {
    await prisma.role.create({
      data: {
        name: "کاربر عادی",
        description: "دسترسی محدود",
        permissions: JSON.stringify(["sales.view", "reports.view"]),
        isActive: true,
      },
    });
    console.log("✓ Created user role");
  }

  // Create departments
  const salesDept = await prisma.department.findUnique({
    where: { code: "SALES" },
  });
  if (!salesDept) {
    await prisma.department.create({
      data: {
        name: "بخش فروش",
        code: "SALES",
        description: "مسئول فروش و روابط مشتریان",
        manager: "مدیر فروش",
      },
    });
    console.log("✓ Created Sales department");
  }

  const inventoryDept = await prisma.department.findUnique({
    where: { code: "INVENTORY" },
  });
  if (!inventoryDept) {
    await prisma.department.create({
      data: {
        name: "بخش انبار و لجستیک",
        code: "INVENTORY",
        description: "مسئول مدیریت انبار و توزیع",
        manager: "مدیر انبار",
      },
    });
    console.log("✓ Created Inventory department");
  }

  const accountingDept = await prisma.department.findUnique({
    where: { code: "ACCOUNTING" },
  });
  if (!accountingDept) {
    await prisma.department.create({
      data: {
        name: "بخش حسابداری",
        code: "ACCOUNTING",
        description: "مسئول امور مالی و حسابداری",
        manager: "مدیر حسابداری",
      },
    });
    console.log("✓ Created Accounting department");
  }

  // Create categories
  const categories = [
    { name: "الکترونیک" },
    { name: "پوشاک" },
    { name: "گوشی‌ها" },
    { name: "لپ‌تاپ" },
    { name: "لوازم جانبی" },
  ];

  for (const cat of categories) {
    const exists = await prisma.category.findUnique({
      where: { name: cat.name },
    });
    if (!exists) {
      await prisma.category.create({ data: cat });
    }
  }
  console.log("✓ Created categories");

  // Create sample products
  const productCount = await prisma.product.count();
  if (productCount === 0) {
    const electronics = await prisma.category.findUnique({
      where: { name: "الکترونیک" },
    });

    await prisma.product.createMany({
      data: [
        {
          code: "PROD-001",
          name: "لپ‌تاپ استوک",
          description: "لپ‌تاپ با پردازندگی قدرتمند",
          categoryId: electronics?.id,
          unitPrice: 8999000,
          costPrice: 7000000,
          currency: "IRR",
          reorderLevel: 5,
        },
        {
          code: "PROD-002",
          name: "موس بی‌سیم",
          description: "موس باتری‌دار و ارگونومیک",
          categoryId: electronics?.id,
          unitPrice: 450000,
          costPrice: 300000,
          currency: "IRR",
          reorderLevel: 20,
        },
        {
          code: "PROD-003",
          name: "صفحه‌کلید مکانیکی",
          description: "صفحه‌کلید RGB مکانیکی",
          categoryId: electronics?.id,
          unitPrice: 1899000,
          costPrice: 1200000,
          currency: "IRR",
          reorderLevel: 10,
        },
      ],
    });
    console.log("✓ Created sample products");
  }

  // Create sample warehouse
  const warehouseCount = await prisma.warehouse.count();
  if (warehouseCount === 0) {
    const warehouse = await prisma.warehouse.create({
      data: {
        code: "WH-001",
        name: "انبار مرکزی تهران",
        location: "تهران - خیابان آزادی",
        capacity: 10000,
      },
    });
    console.log("✓ Created sample warehouse");

    // Add inventory items
    const products = await prisma.product.findMany();
    for (const product of products) {
      await prisma.inventoryItem.create({
        data: {
          productId: product.id,
          warehouseId: warehouse.id,
          quantity: Math.floor(Math.random() * 100) + 10,
          minLevel: 5,
          maxLevel: 1000,
        },
      });
    }
    console.log("✓ Created inventory items");
  }

  // Create sample customers
  const customerCount = await prisma.customer.count();
  if (customerCount === 0) {
    await prisma.customer.createMany({
      data: [
        {
          code: "CUST-001",
          name: "شرکت تجارت ایران",
          type: "company",
          email: "info@commerce-ir.com",
          phone: "02177778888",
          address: "تهران، خیابان تجریش",
          city: "تهران",
          state: "تهران",
          country: "ایران",
          category: "gold",
          credit: 50000000,
          creditLimit: 100000000,
        },
        {
          code: "CUST-002",
          name: "علی احمدی",
          type: "individual",
          email: "ali@example.com",
          phone: "09121234567",
          address: "تهران، خیابان ولیعصر",
          city: "تهران",
          state: "تهران",
          country: "ایران",
          category: "silver",
          credit: 10000000,
          creditLimit: 50000000,
        },
      ],
    });
    console.log("✓ Created sample customers");
  }

  // Create sample suppliers
  const supplierCount = await prisma.supplier.count();
  if (supplierCount === 0) {
    await prisma.supplier.createMany({
      data: [
        {
          code: "SUP-001",
          name: "صنایع الکترونیک ایران",
          email: "info@electronics-iran.ir",
          phone: "02133334444",
          address: "تهران، منطقه صنعتی",
          city: "تهران",
          country: "ایران",
          rating: 4.5,
          category: "الکترونیک",
          isActive: true,
        },
        {
          code: "SUP-002",
          name: "شرکت واردات بزرگ",
          email: "info@import-co.ir",
          phone: "02155556666",
          address: "اصفهان، منطقه تجاری",
          city: "اصفهان",
          country: "ایران",
          rating: 4.2,
          category: "تجهیزات",
          isActive: true,
        },
      ],
    });
    console.log("✓ Created sample suppliers");
  }

  // Create sample accounts
  const accountCount = await prisma.chartOfAccounts.count();
  if (accountCount === 0) {
    await prisma.chartOfAccounts.createMany({
      data: [
        {
          code: "1000",
          name: "موجودی نقدی",
          type: "asset",
          category: "دارایی جاری",
          currency: "IRR",
        },
        {
          code: "1200",
          name: "حساب‌های دریافتنی",
          type: "asset",
          category: "دارایی جاری",
          currency: "IRR",
        },
        {
          code: "2000",
          name: "حساب‌های پرداختنی",
          type: "liability",
          category: "بدهی‌های جاری",
          currency: "IRR",
        },
        {
          code: "4000",
          name: "درآمد فروش",
          type: "income",
          category: "درآمد",
          currency: "IRR",
        },
        {
          code: "5000",
          name: "هزینه فروش",
          type: "expense",
          category: "هزینه",
          currency: "IRR",
        },
      ],
    });
    console.log("✓ Created chart of accounts");
  }

  // Phase 3: CRM & Sales - Customers
  const customerCount = await prisma.customer.count();
  if (customerCount === 0) {
    await prisma.customer.createMany({
      data: [
        {
          code: "CUST001",
          name: "شرکت فن‌آوری پارتیان",
          type: "company",
          email: "contact@partiyan.com",
          phone: "+98 21 1234 5678",
          address: "تهران، خیابان ولیعصر",
          city: "تهران",
          state: "تهران",
          country: "ایران",
          postalCode: "1945634",
          taxId: "14006547893",
          credit: 500000000,
          creditLimit: 1000000000,
          category: "gold",
        },
        {
          code: "CUST002",
          name: "مؤسسه تجارت الکترونیکی رایتل",
          type: "company",
          email: "info@raytel.ir",
          phone: "+98 21 8876 5432",
          address: "تهران، بزرگراه چمران",
          city: "تهران",
          state: "تهران",
          country: "ایران",
          postalCode: "1567234",
          taxId: "98765432110",
          credit: 300000000,
          creditLimit: 500000000,
          category: "silver",
        },
        {
          code: "CUST003",
          name: "علی احمدی",
          type: "individual",
          email: "ali.ahmadi@email.com",
          phone: "+98 912 345 6789",
          address: "تهران، خیابان استقلال",
          city: "تهران",
          state: "تهران",
          country: "ایران",
          postalCode: "1435789",
          taxId: "0012345678",
          credit: 50000000,
          creditLimit: 100000000,
          category: "bronze",
        },
        {
          code: "CUST004",
          name: "شرکت صنعتی سپاهان",
          type: "company",
          email: "sales@sepahan.co.ir",
          phone: "+98 31 3245 6789",
          address: "اصفهان، میدان کاخ",
          city: "اصفهان",
          state: "اصفهان",
          country: "ایران",
          postalCode: "8137654",
          taxId: "12345678901",
          credit: 750000000,
          creditLimit: 1500000000,
          category: "gold",
        },
      ],
    });
    console.log("✓ Created demo customers");
  }

  // Phase 3: Contracts
  const contractCount = await prisma.contract.count();
  if (contractCount === 0) {
    const customers = await prisma.customer.findMany({ take: 2 });
    if (customers.length > 0) {
      await prisma.contract.createMany({
        data: [
          {
            contractNumber: "CT-2024-001",
            customerId: customers[0].id,
            title: "توافق‌نامه فروش سالانه نرم‌افزار",
            description: "توافق‌نامه 12 ماهه برای فروش و پشتیبانی نرم‌افزار",
            startDate: new Date("2024-01-01"),
            endDate: new Date("2024-12-31"),
            value: 5000000000,
            currency: "IRR",
            status: "active",
            autoRenew: true,
            terms:
              "شرایط: پرداخت نقد یا 30 روز اعتبار. خدمات پشتیبانی 24 ساعت شامل است.",
          },
          {
            contractNumber: "CT-2024-002",
            customerId: customers[1].id,
            title: "قرارداد خدمات مشاوره فناوری اطلاعات",
            description: "قرارداد 6 ماهه برای خدمات مشاوره و پیاده‌سازی",
            startDate: new Date("2024-02-01"),
            endDate: new Date("2024-07-31"),
            value: 2000000000,
            currency: "IRR",
            status: "active",
            autoRenew: false,
            terms: "شرایط: تحویل 2 مشاور برای 40 ساعت هفتگی",
          },
        ],
      });
      console.log("✓ Created demo contracts");
    }
  }

  // Phase 3: Campaigns
  const campaignCount = await prisma.campaign.count();
  if (campaignCount === 0) {
    await prisma.campaign.createMany({
      data: [
        {
          name: "کمپین بهار محصولات نرم‌افزار",
          type: "email",
          startDate: new Date("2024-03-01"),
          endDate: new Date("2024-04-30"),
          content: "محصولات نرم‌افزاری با تخفیف ویژه برای گروه مشتریان طلایی",
          status: "active",
          targetGroup: JSON.stringify({
            category: "gold",
            minPurchase: 1000000000,
          }),
          sentCount: 1250,
          openRate: 42.5,
          clickRate: 18.7,
        },
        {
          name: "جشنواره تابستانی خدمات ابری",
          type: "sms",
          startDate: new Date("2024-06-01"),
          endDate: new Date("2024-08-31"),
          content: "آگاهی‌رسانی در خصوص خدمات ابری جدید با مزایای ویژه",
          status: "scheduled",
          targetGroup: JSON.stringify({
            category: ["silver", "bronze"],
            region: "central",
          }),
          sentCount: 0,
          openRate: 0,
          clickRate: 0,
        },
        {
          name: "برنامه ��ازاریابی پاییز 1403",
          type: "social",
          startDate: new Date("2024-09-01"),
          endDate: new Date("2024-11-30"),
          content: "تبلیغات شبکه‌های اجتماعی برای معرفی محصولات جدید",
          status: "draft",
          targetGroup: JSON.stringify({
            age: "18-55",
            interests: ["technology", "business"],
          }),
          sentCount: 0,
          openRate: 0,
          clickRate: 0,
        },
      ],
    });
    console.log("✓ Created demo campaigns");
  }

  // Phase 4: HR & Payroll - Employees
  const employeeCount = await prisma.employee.count();
  if (employeeCount === 0) {
    const employees = await prisma.employee.createMany({
      data: [
        {
          personalCode: "EMP001",
          firstName: "علی",
          lastName: "محمدی",
          fatherName: "محمد",
          gender: "male",
          birthDate: new Date("1990-05-15"),
          maritalStatus: "married",
          nationality: "Iranian",
          nationalId: "0123456789",
          passportNo: "N12345678",
          idIssuePlace: "تهران",
          primaryPhone: "+98 912 111 1111",
          emergencyPhone: "+98 912 222 2222",
          email: "ali.mohammadi@email.com",
          organizationEmail: "ali.mohammadi@company.com",
          state: "تهران",
          city: "تهران",
          address: "خیابان ولیعصر",
          postalCode: "1945634",
          emergencyContactName: "فاطمه محمدی",
          emergencyContactRelation: "همسر",
          emergencyContactPhone: "+98 912 222 2222",
          position: "مدیر فروش",
          department: "فروش",
          employmentType: "full-time",
          startDate: new Date("2018-01-15"),
          workLocation: "دفتر اصلی",
          jobLevel: "manager",
          salaryGroup: "A",
          shiftPattern: "morning",
          jobDescription: "مدیریت تیم فروش و مشتریان",
          baseSalary: 50000000,
          paymentType: "monthly",
          currency: "IRR",
          bankAccount: "1234567890",
          iban: "IR1234567890123456",
          bankName: "بانک صادرات",
          accountHolderName: "علی محمدی",
          bonusPercentage: 15,
          workStatus: "active",
        },
        {
          personalCode: "EMP002",
          firstName: "سارا",
          lastName: "احمدی",
          fatherName: "احمد",
          gender: "female",
          birthDate: new Date("1992-03-20"),
          maritalStatus: "single",
          nationality: "Iranian",
          nationalId: "0234567891",
          passportNo: "N87654321",
          idIssuePlace: "تهران",
          primaryPhone: "+98 912 333 3333",
          email: "sara.ahmadi@email.com",
          organizationEmail: "sara.ahmadi@company.com",
          state: "تهران",
          city: "تهران",
          position: "متخصص منابع انسانی",
          department: "منابع انسانی",
          employmentType: "full-time",
          startDate: new Date("2019-06-10"),
          workLocation: "دفتر اصلی",
          jobLevel: "mid",
          salaryGroup: "B",
          shiftPattern: "morning",
          jobDescription: "مدیریت جذب و استخدام",
          baseSalary: 35000000,
          paymentType: "monthly",
          currency: "IRR",
          bankAccount: "2345678901",
          iban: "IR2345678901234567",
          bankName: "بانک ملی",
          accountHolderName: "سارا احمدی",
          bonusPercentage: 10,
          workStatus: "active",
        },
        {
          personalCode: "EMP003",
          firstName: "مجید",
          lastName: "حسنی",
          fatherName: "حسن",
          gender: "male",
          birthDate: new Date("1988-08-12"),
          maritalStatus: "married",
          nationality: "Iranian",
          nationalId: "0345678902",
          passportNo: "N13579246",
          idIssuePlace: "اصفهان",
          primaryPhone: "+98 912 444 4444",
          email: "majid.hasani@email.com",
          organizationEmail: "majid.hasani@company.com",
          state: "اصفهان",
          city: "اصفهان",
          address: "میدان انقلاب",
          postalCode: "8137654",
          emergencyContactName: "لیلا حسنی",
          emergencyContactRelation: "همسر",
          emergencyContactPhone: "+98 912 555 5555",
          position: "مهندس نرم‌افزار",
          department: "فناوری اطلاعات",
          employmentType: "full-time",
          startDate: new Date("2017-03-20"),
          workLocation: "دفتر اصلی",
          jobLevel: "senior",
          salaryGroup: "A",
          shiftPattern: "morning",
          jobDescription: "توسعه و نگهداری سیستم‌های نرم‌افزاری",
          baseSalary: 45000000,
          paymentType: "monthly",
          currency: "IRR",
          bankAccount: "3456789012",
          iban: "IR3456789012345678",
          bankName: "بانک تجارت",
          accountHolderName: "مجید حسنی",
          bonusPercentage: 12,
          workStatus: "active",
        },
      ],
    });
    console.log("✓ Created demo employees");
  }

  // Phase 4: Attendance Records
  const attendanceCount = await prisma.attendance.count();
  if (attendanceCount === 0) {
    const employees = await prisma.employee.findMany({ take: 3 });
    if (employees.length > 0) {
      const attendanceData = [];
      for (let i = 0; i < 20; i++) {
        const date = new Date();
        date.setDate(date.getDate() - i);
        for (const emp of employees) {
          attendanceData.push({
            employeeId: emp.id,
            date: date,
            checkInTime: new Date(date.getTime() + 8 * 60 * 60 * 1000),
            checkOutTime: new Date(date.getTime() + 17 * 60 * 60 * 1000),
            workHours: 8,
            overtimeHours: Math.random() > 0.7 ? 2 : 0,
            status: Math.random() > 0.95 ? "absent" : "present",
            notes: "",
          });
        }
      }
      await prisma.attendance.createMany({ data: attendanceData });
      console.log("✓ Created attendance records");
    }
  }

  // Phase 4: Leave Requests
  const leaveCount = await prisma.leave.count();
  if (leaveCount === 0) {
    const employees = await prisma.employee.findMany({ take: 2 });
    if (employees.length > 0) {
      await prisma.leave.createMany({
        data: [
          {
            employeeId: employees[0].id,
            leaveType: "annual",
            startDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
            endDate: new Date(Date.now() + 10 * 24 * 60 * 60 * 1000),
            daysRequested: 3,
            status: "approved",
            approvedBy: "مدیر",
            approvedDate: new Date(),
          },
          {
            employeeId: employees[1].id,
            leaveType: "sick",
            startDate: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000),
            endDate: new Date(Date.now() + 16 * 24 * 60 * 60 * 1000),
            daysRequested: 2,
            status: "pending",
          },
        ],
      });
      console.log("✓ Created leave requests");
    }
  }

  // Phase 4: Salaries
  const salaryCount = await prisma.salary.count();
  if (salaryCount === 0) {
    const employees = await prisma.employee.findMany({ take: 3 });
    if (employees.length > 0) {
      const currentMonth = new Date().getMonth() + 1;
      const currentYear = new Date().getFullYear();
      await prisma.salary.createMany({
        data: employees.map((emp) => ({
          employeeId: emp.id,
          month: currentMonth,
          year: currentYear,
          baseSalary: emp.baseSalary,
          overtimeAmount: 2000000,
          bonusAmount: emp.baseSalary * (emp.bonusPercentage / 100),
          totalIncome:
            emp.baseSalary +
            2000000 +
            emp.baseSalary * (emp.bonusPercentage / 100),
          insuranceDeduction: (emp.baseSalary * 0.0925) | 0,
          taxDeduction: (emp.baseSalary * 0.1) | 0,
          totalDeductions: (emp.baseSalary * 0.0925 + emp.baseSalary * 0.1) | 0,
          netSalary: Math.round(
            emp.baseSalary +
              2000000 +
              emp.baseSalary * (emp.bonusPercentage / 100) -
              emp.baseSalary * 0.0925 -
              emp.baseSalary * 0.1,
          ),
          paymentStatus: "pending",
        })),
      });
      console.log("✓ Created salary records");
    }
  }

  // Phase 4: Performance Reviews
  const performanceCount = await prisma.performance.count();
  if (performanceCount === 0) {
    const employees = await prisma.employee.findMany({ take: 2 });
    if (employees.length > 0) {
      await prisma.performance.createMany({
        data: employees.map((emp) => ({
          employeeId: emp.id,
          reviewDate: new Date(),
          reviewer: "مدیر HR",
          quality: 4,
          creativity: 4,
          teamwork: 5,
          commitment: 4,
          punctuality: 5,
          overallRating: 4.4,
          comments: "عملکرد خوب و رضایت‌بخش",
          improvementPlan: "توسعه مهار��‌های تکنیکی",
          nextReviewDate: new Date(Date.now() + 6 * 30 * 24 * 60 * 60 * 1000),
        })),
      });
      console.log("✓ Created performance reviews");
    }
  }

  // Phase 4: Benefits
  const benefitCount = await prisma.benefit.count();
  if (benefitCount === 0) {
    await prisma.benefit.createMany({
      data: [
        {
          name: "بیمه تکمیلی",
          description: "بیمه درمانی تکمیلی برای کارمند و خانواده",
          benefitType: "benefit",
          amount: 2000000,
          frequency: "annual",
        },
        {
          name: "پاداش سالانه",
          description: "پاداش عملکرد سالانه بر اساس ارزیابی",
          benefitType: "reward",
          amount: 10000000,
          frequency: "annual",
        },
        {
          name: "وام قرض‌الحسنه",
          description: "وام بدون بهره برای نیازهای فوری",
          benefitType: "benefit",
          amount: 50000000,
          frequency: "oneTime",
        },
      ],
    });
    console.log("✓ Created benefits");
  }

  console.log("\n✓ Database seeding completed!");
}

main()
  .catch((e) => {
    console.error("Seeding error:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

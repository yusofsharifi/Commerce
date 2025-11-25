import { RequestHandler } from "express";
import prisma from "../prisma";

// ================================
// EMPLOYEES
// ================================

export const listEmployees: RequestHandler = async (req, res) => {
  try {
    const employees = await prisma.employee.findMany({
      include: {
        manager: { select: { id: true, firstName: true, lastName: true } },
        attendance: { take: 5, orderBy: { date: "desc" } },
        leaves: { where: { status: "approved" } },
      },
      orderBy: { createdAt: "desc" },
    });
    res.json({ employees });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Failed to fetch employees" });
  }
};

export const getEmployee: RequestHandler = async (req, res) => {
  try {
    const { id } = req.params;
    const employee = await prisma.employee.findUnique({
      where: { id },
      include: {
        manager: true,
        subordinates: true,
        documents: true,
        attendance: { orderBy: { date: "desc" }, take: 30 },
        leaves: true,
        salaries: { orderBy: { year: "desc", month: "desc" }, take: 12 },
        performances: { orderBy: { reviewDate: "desc" } },
      },
    });
    if (!employee) return res.status(404).json({ error: "Employee not found" });
    res.json(employee);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Failed to fetch employee" });
  }
};

export const createEmployee: RequestHandler = async (req, res) => {
  try {
    const {
      personalCode,
      firstName,
      lastName,
      fatherName,
      gender,
      birthDate,
      maritalStatus,
      nationality,
      nationalId,
      passportNo,
      idIssuePlace,
      primaryPhone,
      emergencyPhone,
      email,
      organizationEmail,
      state,
      city,
      address,
      postalCode,
      emergencyContactName,
      emergencyContactRelation,
      emergencyContactPhone,
      position,
      department,
      managerId,
      employmentType,
      startDate,
      endDate,
      workLocation,
      jobLevel,
      salaryGroup,
      shiftPattern,
      jobDescription,
      baseSalary,
      paymentType,
      currency,
      bankAccount,
      iban,
      bankName,
      accountHolderName,
      bonusPercentage,
    } = req.body;

    const employee = await prisma.employee.create({
      data: {
        personalCode,
        firstName,
        lastName,
        fatherName,
        gender,
        birthDate: birthDate ? new Date(birthDate) : null,
        maritalStatus,
        nationality,
        nationalId,
        passportNo,
        idIssuePlace,
        primaryPhone,
        emergencyPhone,
        email,
        organizationEmail,
        state,
        city,
        address,
        postalCode,
        emergencyContactName,
        emergencyContactRelation,
        emergencyContactPhone,
        position,
        department,
        managerId,
        employmentType,
        startDate: new Date(startDate),
        endDate: endDate ? new Date(endDate) : null,
        workLocation,
        jobLevel,
        salaryGroup,
        shiftPattern,
        jobDescription,
        baseSalary: Number(baseSalary),
        paymentType,
        currency,
        bankAccount,
        iban,
        bankName,
        accountHolderName,
        bonusPercentage: Number(bonusPercentage) || 0,
      },
    });
    res.status(201).json(employee);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Failed to create employee" });
  }
};

export const updateEmployee: RequestHandler = async (req, res) => {
  try {
    const { id } = req.params;
    const data = req.body;

    // Convert date strings to Date objects
    if (data.birthDate) data.birthDate = new Date(data.birthDate);
    if (data.startDate) data.startDate = new Date(data.startDate);
    if (data.endDate) data.endDate = data.endDate ? new Date(data.endDate) : null;
    if (data.lastPromotionDate)
      data.lastPromotionDate = new Date(data.lastPromotionDate);
    if (data.terminationDate)
      data.terminationDate = new Date(data.terminationDate);
    if (data.insuranceStartDate)
      data.insuranceStartDate = new Date(data.insuranceStartDate);
    if (data.insuranceEndDate)
      data.insuranceEndDate = new Date(data.insuranceEndDate);

    // Convert numbers
    if (data.baseSalary) data.baseSalary = Number(data.baseSalary);
    if (data.bonusPercentage)
      data.bonusPercentage = Number(data.bonusPercentage);
    if (data.insuranceEmployerShare)
      data.insuranceEmployerShare = Number(data.insuranceEmployerShare);
    if (data.insuranceEmployeeShare)
      data.insuranceEmployeeShare = Number(data.insuranceEmployeeShare);
    if (data.incomeTax) data.incomeTax = Number(data.incomeTax);

    const employee = await prisma.employee.update({
      where: { id },
      data,
      include: { manager: true, subordinates: true },
    });
    res.json(employee);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Failed to update employee" });
  }
};

export const deleteEmployee: RequestHandler = async (req, res) => {
  try {
    const { id } = req.params;
    await prisma.employee.delete({ where: { id } });
    res.json({ message: "Employee deleted" });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Failed to delete employee" });
  }
};

// ================================
// ATTENDANCE
// ================================

export const listAttendance: RequestHandler = async (req, res) => {
  try {
    const { employeeId, startDate, endDate } = req.query;
    const attendance = await prisma.attendance.findMany({
      where: {
        employeeId: employeeId as string,
        date: {
          gte: startDate ? new Date(startDate as string) : undefined,
          lte: endDate ? new Date(endDate as string) : undefined,
        },
      },
      include: { employee: { select: { firstName: true, lastName: true } } },
      orderBy: { date: "desc" },
    });
    res.json({ attendance });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Failed to fetch attendance" });
  }
};

export const recordAttendance: RequestHandler = async (req, res) => {
  try {
    const {
      employeeId,
      date,
      checkInTime,
      checkOutTime,
      workHours,
      overtimeHours,
      status,
      notes,
    } = req.body;

    const attendance = await prisma.attendance.create({
      data: {
        employeeId,
        date: new Date(date),
        checkInTime: checkInTime ? new Date(checkInTime) : null,
        checkOutTime: checkOutTime ? new Date(checkOutTime) : null,
        workHours: Number(workHours) || 0,
        overtimeHours: Number(overtimeHours) || 0,
        status,
        notes,
      },
      include: { employee: true },
    });
    res.status(201).json(attendance);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Failed to record attendance" });
  }
};

export const updateAttendance: RequestHandler = async (req, res) => {
  try {
    const { id } = req.params;
    const data = req.body;

    if (data.date) data.date = new Date(data.date);
    if (data.checkInTime) data.checkInTime = new Date(data.checkInTime);
    if (data.checkOutTime) data.checkOutTime = new Date(data.checkOutTime);
    if (data.workHours) data.workHours = Number(data.workHours);
    if (data.overtimeHours) data.overtimeHours = Number(data.overtimeHours);

    const attendance = await prisma.attendance.update({
      where: { id },
      data,
      include: { employee: true },
    });
    res.json(attendance);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Failed to update attendance" });
  }
};

// ================================
// LEAVES
// ================================

export const listLeaves: RequestHandler = async (req, res) => {
  try {
    const { employeeId, status } = req.query;
    const leaves = await prisma.leave.findMany({
      where: {
        employeeId: employeeId as string,
        status: status as string,
      },
      include: { employee: { select: { firstName: true, lastName: true } } },
      orderBy: { startDate: "desc" },
    });
    res.json({ leaves });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Failed to fetch leaves" });
  }
};

export const requestLeave: RequestHandler = async (req, res) => {
  try {
    const {
      employeeId,
      leaveType,
      startDate,
      endDate,
      daysRequested,
    } = req.body;

    const leave = await prisma.leave.create({
      data: {
        employeeId,
        leaveType,
        startDate: new Date(startDate),
        endDate: new Date(endDate),
        daysRequested: Number(daysRequested),
        status: "pending",
      },
      include: { employee: true },
    });
    res.status(201).json(leave);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Failed to request leave" });
  }
};

export const approveLeave: RequestHandler = async (req, res) => {
  try {
    const { id } = req.params;
    const { approverComments, approvedBy } = req.body;

    const leave = await prisma.leave.update({
      where: { id },
      data: {
        status: "approved",
        approverComments,
        approvedBy,
        approvedDate: new Date(),
      },
      include: { employee: true },
    });
    res.json(leave);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Failed to approve leave" });
  }
};

export const rejectLeave: RequestHandler = async (req, res) => {
  try {
    const { id } = req.params;
    const { approverComments } = req.body;

    const leave = await prisma.leave.update({
      where: { id },
      data: {
        status: "rejected",
        approverComments,
      },
      include: { employee: true },
    });
    res.json(leave);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Failed to reject leave" });
  }
};

export const getLeaveBalance: RequestHandler = async (req, res) => {
  try {
    const { employeeId } = req.params;
    const currentYear = new Date().getFullYear();

    let balance = await prisma.leaveBalance.findUnique({
      where: {
        employeeId_year: {
          employeeId,
          year: currentYear,
        } as any,
      },
    });

    if (!balance) {
      balance = await prisma.leaveBalance.create({
        data: {
          employeeId,
          year: currentYear,
          annualAllocation: 20,
          used: 0,
          remaining: 20,
        },
      });
    }
    res.json(balance);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Failed to fetch leave balance" });
  }
};

// ================================
// PAYROLL
// ================================

export const listPayroll: RequestHandler = async (req, res) => {
  try {
    const { month, year } = req.query;
    const salaries = await prisma.salary.findMany({
      where: {
        month: month ? Number(month) : undefined,
        year: year ? Number(year) : undefined,
      },
      include: { employee: { select: { firstName: true, lastName: true } } },
      orderBy: { createdAt: "desc" },
    });
    res.json({ salaries });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Failed to fetch payroll" });
  }
};

export const calculatePayroll: RequestHandler = async (req, res) => {
  try {
    const { employeeIds, month, year } = req.body;

    const employees = await prisma.employee.findMany({
      where: { id: { in: employeeIds } },
    });

    const salaries = await Promise.all(
      employees.map(async (emp) => {
        const attendance = await prisma.attendance.aggregate({
          where: {
            employeeId: emp.id,
            date: {
              gte: new Date(`${year}-${String(month).padStart(2, "0")}-01`),
              lt: new Date(`${year}-${String(month).padStart(2, "0")}-32`),
            },
          },
          _sum: {
            overtimeHours: true,
          },
        });

        const overtimeAmount =
          (attendance._sum.overtimeHours || 0) *
          (emp.baseSalary / 160);
        const totalIncome = emp.baseSalary + overtimeAmount;
        const insuranceDeduction = totalIncome * 0.0925;
        const taxDeduction = totalIncome * 0.1;
        const totalDeductions = insuranceDeduction + taxDeduction;
        const netSalary = totalIncome - totalDeductions;

        return prisma.salary.create({
          data: {
            employeeId: emp.id,
            month: Number(month),
            year: Number(year),
            baseSalary: emp.baseSalary,
            overtimeAmount: Math.round(overtimeAmount),
            totalIncome: Math.round(totalIncome),
            insuranceDeduction: Math.round(insuranceDeduction),
            taxDeduction: Math.round(taxDeduction),
            totalDeductions: Math.round(totalDeductions),
            netSalary: Math.round(netSalary),
          },
        });
      })
    );

    res.status(201).json({ salaries });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Failed to calculate payroll" });
  }
};

export const getSalarySLip: RequestHandler = async (req, res) => {
  try {
    const { id } = req.params;
    const salary = await prisma.salary.findUnique({
      where: { id },
      include: { employee: true },
    });
    if (!salary) return res.status(404).json({ error: "Salary not found" });
    res.json(salary);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Failed to fetch salary slip" });
  }
};

export const updateSalaryStatus: RequestHandler = async (req, res) => {
  try {
    const { id } = req.params;
    const { paymentStatus, paymentDate, transactionNo, paymentMethod } =
      req.body;

    const salary = await prisma.salary.update({
      where: { id },
      data: {
        paymentStatus,
        paymentDate: paymentDate ? new Date(paymentDate) : undefined,
        transactionNo,
        paymentMethod,
      },
      include: { employee: true },
    });
    res.json(salary);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Failed to update salary status" });
  }
};

// ================================
// PERFORMANCE
// ================================

export const listPerformance: RequestHandler = async (req, res) => {
  try {
    const { employeeId } = req.query;
    const performance = await prisma.performance.findMany({
      where: { employeeId: employeeId as string },
      include: { employee: { select: { firstName: true, lastName: true } } },
      orderBy: { reviewDate: "desc" },
    });
    res.json({ performance });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Failed to fetch performance" });
  }
};

export const createPerformanceReview: RequestHandler = async (req, res) => {
  try {
    const {
      employeeId,
      reviewDate,
      reviewer,
      quality,
      creativity,
      teamwork,
      commitment,
      punctuality,
      comments,
      improvementPlan,
      nextReviewDate,
    } = req.body;

    const overallRating =
      (Number(quality) +
        Number(creativity) +
        Number(teamwork) +
        Number(commitment) +
        Number(punctuality)) /
      5;

    const performance = await prisma.performance.create({
      data: {
        employeeId,
        reviewDate: new Date(reviewDate),
        reviewer,
        quality: Number(quality),
        creativity: Number(creativity),
        teamwork: Number(teamwork),
        commitment: Number(commitment),
        punctuality: Number(punctuality),
        overallRating,
        comments,
        improvementPlan,
        nextReviewDate: nextReviewDate ? new Date(nextReviewDate) : null,
      },
      include: { employee: true },
    });
    res.status(201).json(performance);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Failed to create performance review" });
  }
};

// ================================
// BENEFITS
// ================================

export const listBenefits: RequestHandler = async (req, res) => {
  try {
    const benefits = await prisma.benefit.findMany({
      orderBy: { createdAt: "desc" },
    });
    res.json({ benefits });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Failed to fetch benefits" });
  }
};

export const createBenefit: RequestHandler = async (req, res) => {
  try {
    const { name, description, benefitType, amount, frequency, criteria } =
      req.body;

    const benefit = await prisma.benefit.create({
      data: {
        name,
        description,
        benefitType,
        amount: Number(amount),
        frequency,
        criteria: criteria ? JSON.stringify(criteria) : null,
      },
    });
    res.status(201).json(benefit);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Failed to create benefit" });
  }
};

export const assignBenefit: RequestHandler = async (req, res) => {
  try {
    const { employeeId, benefitId, grantDate, amount } = req.body;

    const employeeBenefit = await prisma.employeeBenefit.create({
      data: {
        employeeId,
        benefitId,
        grantDate: new Date(grantDate),
        amount: Number(amount),
      },
    });
    res.status(201).json(employeeBenefit);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Failed to assign benefit" });
  }
};

// ================================
// HR REPORTS
// ================================

export const getHRSummary: RequestHandler = async (req, res) => {
  try {
    const totalEmployees = await prisma.employee.count();
    const activeEmployees = await prisma.employee.count({
      where: { workStatus: "active" },
    });
    const totalDepartments = await prisma.department.count();

    const currentMonth = new Date().getMonth() + 1;
    const currentYear = new Date().getFullYear();

    const attendanceToday = await prisma.attendance.count({
      where: {
        date: {
          gte: new Date(currentYear, currentMonth - 1, new Date().getDate()),
          lt: new Date(currentYear, currentMonth - 1, new Date().getDate() + 1),
        },
        status: "present",
      },
    });

    const pendingLeaves = await prisma.leave.count({
      where: { status: "pending" },
    });

    const salariesThisMonth = await prisma.salary.findMany({
      where: {
        month: currentMonth,
        year: currentYear,
      },
    });

    const totalSalaryExpense = salariesThisMonth.reduce(
      (sum, s) => sum + s.netSalary,
      0
    );

    const recentPerformances = await prisma.performance.findMany({
      take: 5,
      orderBy: { reviewDate: "desc" },
      include: { employee: { select: { firstName: true, lastName: true } } },
    });

    res.json({
      totalEmployees,
      activeEmployees,
      totalDepartments,
      attendanceToday,
      pendingLeaves,
      totalSalaryExpense,
      salariesThisMonth: salariesThisMonth.length,
      recentPerformances,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Failed to fetch HR summary" });
  }
};

export const getTurnoverReport: RequestHandler = async (req, res) => {
  try {
    const { year } = req.query;

    const terminated = await prisma.employee.count({
      where: {
        terminationDate: {
          gte: new Date(`${year}-01-01`),
          lt: new Date(`${Number(year) + 1}-01-01`),
        },
      },
    });

    const totalEmployees = await prisma.employee.count();
    const turnoverRate =
      totalEmployees > 0 ? (terminated / totalEmployees) * 100 : 0;

    res.json({
      year: Number(year),
      terminatedEmployees: terminated,
      totalEmployees,
      turnoverRate: turnoverRate.toFixed(2),
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Failed to fetch turnover report" });
  }
};

export const getSalaryReport: RequestHandler = async (req, res) => {
  try {
    const { month, year } = req.query;

    const salaries = await prisma.salary.findMany({
      where: {
        month: month ? Number(month) : undefined,
        year: year ? Number(year) : undefined,
      },
    });

    const totalGrossSalary = salaries.reduce((sum, s) => sum + s.totalIncome, 0);
    const totalDeductions = salaries.reduce(
      (sum, s) => sum + s.totalDeductions,
      0
    );
    const totalNetSalary = salaries.reduce((sum, s) => sum + s.netSalary, 0);
    const averageSalary =
      salaries.length > 0 ? totalNetSalary / salaries.length : 0;

    res.json({
      month: Number(month),
      year: Number(year),
      totalEmployeesPaid: salaries.length,
      totalGrossSalary,
      totalDeductions,
      totalNetSalary,
      averageSalary: Math.round(averageSalary),
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Failed to fetch salary report" });
  }
};

export const getAttendanceReport: RequestHandler = async (req, res) => {
  try {
    const { month, year } = req.query;

    const startDate = new Date(
      `${year}-${String(month).padStart(2, "0")}-01`
    );
    const endDate = new Date(
      `${year}-${String(Number(month) + 1).padStart(2, "0")}-01`
    );

    const present = await prisma.attendance.count({
      where: {
        date: { gte: startDate, lt: endDate },
        status: "present",
      },
    });

    const absent = await prisma.attendance.count({
      where: {
        date: { gte: startDate, lt: endDate },
        status: "absent",
      },
    });

    const onLeave = await prisma.attendance.count({
      where: {
        date: { gte: startDate, lt: endDate },
        status: "leave",
      },
    });

    const totalRecords = present + absent + onLeave;

    res.json({
      month: Number(month),
      year: Number(year),
      present,
      absent,
      onLeave,
      total: totalRecords,
      presentPercentage: totalRecords > 0 ? ((present / totalRecords) * 100).toFixed(2) : 0,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Failed to fetch attendance report" });
  }
};

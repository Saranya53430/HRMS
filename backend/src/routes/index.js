import { Router } from 'express';
import healthRoutes from './healthRoutes.js';
import sampleRoutes from './sampleRoutes.js';

const router = Router();

// Core starter endpoints
router.use('/health', healthRoutes);
router.use('/sample', sampleRoutes);

/**
 * Module Route Mounting Placeholders
 * ---------------------------------------------------------------------------
 * Each module developer should mount their feature router here on their branch:
 *
 * router.use('/employees', employeeRoutes);     // Aswanth (feature/employee-management)
 * router.use('/attendance', attendanceRoutes);  // Alisha (feature/attendance-management)
 * router.use('/leaves', leaveRoutes);           // Aswin (feature/leave-management)
 * router.use('/payroll', payrollRoutes);        // Navya (feature/payroll-management)
 * router.use('/recruitment', recruitmentRoutes);// Shyam (feature/recruitment-management)
 * router.use('/performance', performanceRoutes);// Suhail C (feature/performance-management)
 */

export default router;

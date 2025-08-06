import { createRouter, createWebHistory } from "vue-router";
// require no Role
import Register from "../views/Register/RegisterView.vue";
import Login from "../views/LoginView.vue";
import RegisterAdmin from "../views/Register/RegisterAdmin.vue";
import TermsofService from "../components/TermsofService.vue";
import CookieTerms from "../components/CookieTerms.vue";
import PrivacyPolicy from "../components/PrivacyPolicy.vue";

// Roles [ admin , partner ]
import ViewCourse from "../views/Admin/course/viewCourse.vue"; 
import CourseDetail from "../components/CourseDetails.vue";
import RoundDetail from "../components/RoundDetail.vue";
import SendEmail from "../components/SendEmail.vue";
import Notification from "../components/Notification.vue";
import SettingView from '../views/Admin/SettingView.vue'
import NotFoundPage from '../components/NotFoundPage.vue'
import AboutUs from "../components/AboutUs.vue";
import Contact from "../components/Contact.vue";
import HelpCenter from '../components/HelpCenter.vue'

//Partner
import PartnerDashboard from "../views/Partner/DashboardView.vue";    

//Admin
import AdminDashboard from "../views/Admin/DashboardView.vue";
import CreateCourse from "../views/Admin/course/createCourse.vue";
import AddEmployee from "../components/AddEmployee.vue";
import RegistrationReport from "../components/RegistrationReport.vue";
import EditCourse from "../components/EditCourse.vue";
import AttendanceReport from '../components/AttendanceReport.vue'
import Camera from '../components/Camera.vue'




const routes = [
  // no roles required 
  { path: "/", component: Login },

  // Implement roles
  { path: "/register", component: Register },
  { path: "/registeradmin", component: RegisterAdmin},

  // waiting List no role
  {path : "/about" , component : AboutUs} , 
  {path : "/contact" , component : Contact} , 
  {path : "/helpcenter" , component : HelpCenter} , 
  {path : "/policy" , component : PrivacyPolicy} , 
  {path : "/terms" , component : TermsofService} , 
  {path : "/cookie" , component : CookieTerms} , 

  // admin and partner 
  { path : "/setting" , component : SettingView}, // Fixed
  { path : "/courses" , component : ViewCourse}, // Fixed
  { path : "/courses/:id" , component : CourseDetail , props : true}, // Fixed
  { path : "/courses/:courseId/rounds/:roundId" , component : RoundDetail , props : true}, 
  { path :  "/notification" , component : Notification} , 
  { path : "/sendemail" , component : SendEmail},

  //Partner
  { path: "/partner", component: PartnerDashboard}, // Fixed

  //Admin
  { path:  "/admin", component: AdminDashboard }, // Fixed
  { path:  "/report", component: AttendanceReport}, // Fixed
  { path : "/createcourse" , component : CreateCourse} , // N/A
  { path :  "/courses/edit/:id" , component : EditCourse , props : true} , 
  { path : "/addemployee" , component : AddEmployee} , 
  { path :  "/registrations" , component : RegistrationReport} , 
  { path :  "/camera" , component : Camera} , 

  // This matches all unmatched paths
  {
    path: '/:pathMatch(.*)*', 
    name: 'NotFound',
    component: NotFoundPage
  }

];

const router = createRouter({
  history: createWebHistory(),
  routes,
});

export default router;

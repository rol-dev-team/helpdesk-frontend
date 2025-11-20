import { BrowserRouter, Route, Routes } from "react-router-dom";
import { Dashboard } from "./modules/admin/pages/Dashboard";
import { Login } from "./modules/auth/Login";
import { AdminRoutes } from "./routes/AdminRoutes";
import { Settings } from "./modules/admin/pages/Settings";
import { Error } from "./modules/admin/pages/Error";
import { ChangePassword } from "./modules/admin/pages/ChangePassword";
import { Tickets } from "./modules/admin/pages/Tickets";
import { AddNewTicket } from "./modules/admin/pages/AddNewTicket";
import { AddNewClientTicket } from "./modules/admin/pages/AddNewClientTicket";
import { TicketDetails } from "./modules/admin/pages/TicketDetails";
import { CustomerComplaintCreate } from "./modules/admin/pages/CustomerComplaintCreate";
import { Reports } from "./modules/admin/pages/Reports";
import { SlaDetails } from "./modules/admin/pages/SlaDetails";
import { Register } from "./modules/auth/Register";
import { EscalateEdit } from "./modules/admin/components/settings/EscalateEdit";
import { ResetPassword } from "./modules/admin/pages/ResetPassword";
import { AddRemainingSLA } from "./modules/admin/components/settings/AddRemainingSLA";
import { ClientResetPassword } from "./modules/admin/pages/ClientResetPassword";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path='/' element={<Login />} />
        <Route path='change-password' element={<ChangePassword />} />

        <Route path='*' element={<Error />} />
        <Route path='/admin/*' element={<AdminRoutes />}>
          <Route path='*' element={<Error />} />
          <Route path='dashboard' element={<Dashboard />} />
          <Route path='tickets' element={<Tickets />} />
          <Route path='add-new-ticket' element={<AddNewTicket />} />
          <Route path='escalate-edit/:teamId' element={<EscalateEdit />} />
          <Route path='reset-password/:id' element={<ResetPassword />} />
          <Route
            path='client-reset-password/:id'
            element={<ClientResetPassword />}
          />
          <Route path='addremainingsla' element={<AddRemainingSLA />} />

          <Route
            path='add-new-client-ticket'
            element={<AddNewClientTicket />}
          />
          <Route
            path='ticket-details/:ticketNumber'
            element={<TicketDetails />}
          />
          <Route
            path='customer-complaint-create'
            element={<CustomerComplaintCreate />}
          />

          <Route path='reports' element={<Reports />} />

          <Route path='register' element={<Register />} />

          <Route path='sla-details/:id' element={<SlaDetails />} />

          <Route path='settings' element={<Settings />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;

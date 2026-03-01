import { createNativeStackNavigator } from "@react-navigation/native-stack";
import AdminDashboard from "./AdminDashboard";
import AdminUsersScreen from "./AdminUsersScreen";
import AdminUserDetailsScreen from "./AdminUserDetailsScreen";
import AdminBookingsScreen from "./AdminBookingsScreen";
import ManageProviders from "./ManageProviders";
import ManageDoctors from "./ManageDoctors";
import AdminPendingApprovalsScreen from "./AdminPendingApprovalsScreen";

const Stack = createNativeStackNavigator();

export default function AdminStackNavigator() {
  return (
    <Stack.Navigator>
      <Stack.Screen
        name="AdminDashboard"
        component={AdminDashboard}
        options={{ headerShown: false }}
      />

      <Stack.Screen
        name="AdminUsersScreen"
        component={AdminUsersScreen}
        options={{ title: "Manage Users" }}
      />

      <Stack.Screen
        name="AdminUserDetailsScreen"
        component={AdminUserDetailsScreen}
        options={{ title: "User Details" }}
      />

      <Stack.Screen
        name="AdminBookingsScreen"
        component={AdminBookingsScreen}
        options={{ title: "All Bookings" }}
      />

      <Stack.Screen
        name="ManageProviders"
        component={ManageProviders}
        options={{ title: "Service Providers" }}
      />

      <Stack.Screen
        name="ManageDoctors"
        component={ManageDoctors}
        options={{ title: "Manage Doctors" }}
      />

      <Stack.Screen
        name="AdminPendingApprovalsScreen"
        component={AdminPendingApprovalsScreen}
        options={{ title: "Pending Approvals" }}
      />
    </Stack.Navigator>
  );
}

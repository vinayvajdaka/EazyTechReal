import { Outlet } from "react-router-dom";
import SpaceBackground from "../components/common/SpaceBackground";

const PublicLayout = () => {
  return (
    <>
      <SpaceBackground />
      <main>
        <Outlet />
      
      </main>
    </>
  );
};

export default PublicLayout;

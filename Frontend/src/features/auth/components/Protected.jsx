import { useAuth } from "../hooks/useAuth";
import { Navigate } from "react-router";
import React from 'react'
import Navbar from "../../../components/Navbar";

const Protected = ({children}) => {
    const { loading, user } = useAuth()


    if(loading){
        return (
            <>
                <div className="ambient-glow-wrapper">
                    <div className="orb orb-1"></div>
                    <div className="orb orb-2"></div>
                    <div className="orb orb-3"></div>
                </div>
                <Navbar />
                <main className="loading-screen" role="status" aria-label="Loading">
                    <div className="loading-spinner"></div>
                    <h1>Loading PrepPilot...</h1>
                    <p>Preparing your workspace...</p>
                </main>
            </>
        )
    }

    if(!user){
        return <Navigate to={'/login'} />
    }
    
    return children
}

export default Protected
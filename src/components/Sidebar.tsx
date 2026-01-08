import React from 'react';
import { NavLink } from 'react-router-dom';
import { FileText, Brain, BarChart3, Shield } from 'lucide-react';

const navigation = [
    {
        name: 'Meeting Mode',
        path: '/',
        icon: FileText,
    },
    {
        name: 'Context Vault',
        path: '/context',
        icon: Brain,
    },
    {
        name: 'Proof of Work',
        path: '/proof',
        icon: BarChart3,
    },
    {
        name: 'Message Risk Guard',
        path: '/risk',
        icon: Shield,
    },
];

export const Sidebar: React.FC = () => {
    return (
        <aside className="w-64 bg-surface border-r border-border h-screen flex flex-col">
            <div className="p-6 border-b border-border">
                <h1 className="text-xl font-bold text-text-primary">Corporate</h1>
                <h2 className="text-xl font-bold text-primary">Continuity Kit</h2>
            </div>

            <nav className="flex-1 p-4">
                <ul className="space-y-2">
                    {navigation.map((item) => {
                        const Icon = item.icon;
                        return (
                            <li key={item.path}>
                                <NavLink
                                    to={item.path}
                                    className={({ isActive }) =>
                                        `flex items-center gap-3 px-4 py-3 rounded-lg transition-smooth ${isActive
                                            ? 'bg-primary text-white'
                                            : 'text-text-secondary hover:text-text-primary hover:bg-border'
                                        }`
                                    }
                                >
                                    <Icon className="h-5 w-5" />
                                    <span className="font-medium">{item.name}</span>
                                </NavLink>
                            </li>
                        );
                    })}
                </ul>
            </nav>

            <div className="p-4 border-t border-border">
                <NavLink
                    to="/settings"
                    className="flex items-center gap-2 text-sm text-text-secondary hover:text-text-primary transition-smooth"
                >
                    ⚙️ Settings
                </NavLink>
            </div>
        </aside>
    );
};

import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { History, BarChart2, Shield, SearchIcon } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useMidnight } from '@/contexts/MidnightContext';
import CosmicBackground from '@/components/explorer/CosmicBackground';

const ExplorerPage = () => {
    const [searchQuery, setSearchQuery] = useState('');
    const [searchParams] = useSearchParams();
    const positionIdFromUrl = searchParams.get('positionId');
    const { isConnected } = useMidnight();

    const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 });

    const handleMouseMove = (e: React.MouseEvent) => {
        setMousePosition({
            x: (e.clientX / window.innerWidth) * 2 - 1,
            y: (e.clientY / window.innerHeight) * 2 - 1,
        });
    };

    const containerVariants = {
        hidden: { opacity: 0 },
        visible: {
            opacity: 1,
            transition: { staggerChildren: 0.1 }
        }
    };

    const itemVariants = {
        hidden: { y: 20, opacity: 0 },
        visible: {
            y: 0,
            opacity: 1,
            transition: { duration: 0.5 }
        }
    };

    return (
        <div 
            className="min-h-screen bg-background text-foreground relative overflow-hidden"
            onMouseMove={handleMouseMove}
        >
            <CosmicBackground mousePosition={mousePosition} />

            <div className="relative z-10 pt-24 pb-12 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
                <motion.div
                    variants={containerVariants}
                    initial="hidden"
                    animate="visible"
                    className="space-y-12"
                >
                    {/* Header Section */}
                    <div className="text-center space-y-4">
                        <motion.div variants={itemVariants}>
                            <Badge variant="outline" className="px-3 py-1 border-primary/30 text-primary bg-primary/5 mb-4">
                                <Shield className="w-3 h-3 mr-2" />
                                Private Indexer v1.0
                            </Badge>
                        </motion.div>
                        <motion.h1 
                            variants={itemVariants}
                            className="text-4xl sm:text-6xl font-bold tracking-tight bg-clip-text text-transparent bg-gradient-to-b from-foreground to-foreground/50"
                        >
                            Midnight Darkpool Explorer
                        </motion.h1>
                        <motion.p 
                            variants={itemVariants}
                            className="text-lg text-muted-foreground max-w-2xl mx-auto"
                        >
                            Verify shielded transactions and position commitments on the Midnight Network using zero-knowledge proofs.
                        </motion.p>
                    </div>

                    {/* Search Section */}
                    <motion.div variants={itemVariants} className="max-w-3xl mx-auto">
                        <div className="relative group">
                            <div className="absolute -inset-1 bg-gradient-to-r from-primary/50 to-secondary/50 rounded-xl blur opacity-25 group-hover:opacity-50 transition duration-1000"></div>
                            <div className="relative flex gap-2">
                                <div className="relative flex-1">
                                    <SearchIcon className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                                    <Input 
                                        type="text"
                                        placeholder="Search by Position ID, Nullifier, or Commitment Hash..."
                                        className="w-full pl-12 h-14 bg-background/50 border-primary/20 focus:border-primary/50 text-lg rounded-xl transition-all"
                                        value={searchQuery || positionIdFromUrl || ''}
                                        onChange={(e) => setSearchQuery(e.target.value)}
                                    />
                                </div>
                                <Button size="lg" className="h-14 px-8 rounded-xl bg-primary hover:bg-primary/90 text-primary-foreground font-semibold shadow-lg shadow-primary/20 transition-all active:scale-95">
                                    Analyze
                                </Button>
                            </div>
                        </div>
                    </motion.div>

                    {/* Stats/Info Grid */}
                    <motion.div 
                        variants={itemVariants}
                        className="grid grid-cols-1 md:grid-cols-3 gap-6"
                    >
                        {[
                            { icon: History, label: 'Recent Commitments', value: '0', detail: 'Mock' },
                            { icon: BarChart2, label: 'Network TVL (Shielded)', value: '$0.00', detail: 'tUSDC' },
                            { icon: Shield, label: 'Verified Proofs', value: '1,245', detail: 'Total' }
                        ].map((stat, i) => (
                            <div key={i} className="glass-panel p-6 border-primary/10 hover:border-primary/30 transition-all duration-500 group">
                                <div className="flex items-center gap-4">
                                    <div className="p-3 rounded-lg bg-primary/10 text-primary group-hover:bg-primary group-hover:text-primary-foreground transition-all duration-500">
                                        <stat.icon className="w-6 h-6" />
                                    </div>
                                    <div>
                                        <p className="text-sm text-muted-foreground">{stat.label}</p>
                                        <div className="flex items-baseline gap-2">
                                            <span className="text-2xl font-mono font-bold">{stat.value}</span>
                                            <span className="text-xs text-muted-foreground">{stat.detail}</span>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </motion.div>

                    {/* Placeholder for results */}
                    <div className="mt-12 text-center text-muted-foreground pt-12 border-t border-primary/5">
                        {!isConnected ? (
                            <p>Connect your Midnight wallet to view your personal private index.</p>
                        ) : (
                            <p>Enter a search query to inspect private state transitions.</p>
                        )}
                    </div>
                </motion.div>
            </div>
        </div>
    );
};

export default ExplorerPage;

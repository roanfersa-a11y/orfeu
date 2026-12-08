import type {Metadata} from 'next';
import DemoScore from '@/components/demo/DemoScore';
export const metadata:Metadata={title:'Demo score'};

export default function DemoScorePage(){return <DemoScore/>;}

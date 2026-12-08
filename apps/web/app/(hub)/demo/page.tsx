import type {Metadata} from 'next';
import DemoHub from '@/components/demo/DemoHub';
export const metadata:Metadata={title:'Demo'};

export default function DemoPage(){return <DemoHub/>;}

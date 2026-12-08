import type {Metadata} from 'next';
import DemoStudio from '@/components/demo/DemoStudio';
export const metadata:Metadata={title:'Demo studio'};

export default function DemoStudioPage(){return <DemoStudio/>;}

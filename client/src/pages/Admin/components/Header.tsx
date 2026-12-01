import { UserButton } from "@clerk/clerk-react"
import { Link } from 'react-router-dom';


const Header = () => {
  return (
    <div className='flex items-center justify-between'>
			<div className='mb-6 flex min-w-0 items-center gap-3 sm:mb-8'>
				<Link to='/' className='rounded-lg'>
					<img src="/logo.png" alt='TuneFlow home' className='size-10' />
				</Link>
				<div>
					<h1 className='text-2xl font-bold sm:text-3xl'>Music Manager</h1>
					<p className='mt-1 text-sm text-zinc-400 sm:text-base'>Manage your music catalog</p>
				</div>
			</div>
			<UserButton />
		</div>
  )
}

export default Header
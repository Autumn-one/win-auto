const { clipboard } = require( ".." );

async function main ()
{
	const ret = await clipboard.getText();
	console.log( ret );
}

main();


// setTimeout(() => 123,1000)
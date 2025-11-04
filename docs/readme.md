# first install

bun run db:up
bun run db:mig
bun run db:seed


# Development
## Database

bun run db:gen

to push schema in database
bun run db:mig

to see database studio
bun run db:studio 
*note : must clear cors or it will not showing database, use another app to see database

## 
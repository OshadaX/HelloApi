using Microsoft.EntityFrameworkCore;
using HelloApii.Models;

namespace HelloApii.Data
{
    public class AppDbContext : DbContext
    {
        public AppDbContext(DbContextOptions<AppDbContext> options) : base(options)
        {
        }

        public DbSet<TodoTask> Tasks { get; set; }
    }
}

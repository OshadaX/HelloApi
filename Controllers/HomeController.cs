using Microsoft.AspNetCore.Mvc;

namespace HelloApi.Controllers
{
    public class HomeController : Controller
    {
        public IActionResult Index()
        {
            ViewBag.Message = "Hello World from MVC 🚀";
            return View();
        }
    }
}
